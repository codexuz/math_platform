/**
 * The games on the server: what the learner's course gives them to play with, starting and paying a
 * round, and tug of war. The rules live in shared/utils/arcade.ts. A game never counts as a lesson,
 * and what is practised in one does not move the reviews.
 */
import { and, asc, eq, gt, gte, inArray, isNotNull, isNull, lt, max, ne } from 'drizzle-orm'

const G = schema.gameRounds
const T = schema.tugMatches
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
type Tug = typeof T.$inferSelect
const ago = (ms: number) => new Date(Date.now() - ms)

/** Words enough for a round without the same ones all the time. */
const ENOUGH = 8

/**
 * What the games are made of: the words, sentences, pairs and sums of the lessons the learner has
 * reached in the part of the course they are in, and of the next ones while those are too few.
 */
export async function arcadeSource(userId: number, lang: Lang): Promise<{ courseId: number, kind: ArcadeView['kind'], source: ArcadeSource } | null> {
  const path = await pathOf(userId, undefined, lang)
  if (!path) return null
  const { view, here } = path
  const { id: courseId, subject } = view.course
  const grade = here.grade ?? 1
  const lessons = here.units.flatMap(u => u.lessons).filter(l => l.kind === 'lesson' && !l.premium)
  const ids = lessons.map(l => l.id)
  const [blocks, exercises, ctx] = await Promise.all([
    ids.length ? useDb().select({ lessonId: schema.lessonBlocks.lessonId, data: schema.lessonBlocks.data }).from(schema.lessonBlocks).where(and(inArray(schema.lessonBlocks.lessonId, ids), eq(schema.lessonBlocks.kind, 'words'))) : [],
    exercisesOf(ids),
    wordContext(subject, lang)
  ])
  const all = new Map(ctx.pool.map(w => [w.key, w]))
  const maths: MathsSpec[] = []
  const words = new Map<string, Word>()
  const sentences: SentencesSpec['items'] = []
  const facts: Pair[] = []
  for (const l of lessons) {
    if (l.state === 'locked' && (maths.length || Math.max(words.size, facts.length) >= ENOUGH)) continue
    const games = exercises.filter(e => e.lessonId === l.id).map(e => e.game)
    for (const key of wordKeys(blocks.filter(b => b.lessonId === l.id), games)) {
      const w = all.get(key)
      if (w) words.set(key, w)
    }
    for (const g of games) {
      if (g?.type === 'maths') maths.push(g)
      if (g?.type === 'sentences') sentences.push(...g.items)
      if (g?.type === 'match') facts.push(...g.items.map(p => ({ term: pickLang(p.left, lang) || p.left.uz, meaning: pickLang(p.right, lang) || p.right.uz })))
    }
  }
  const pairs = ctx.lang ? wordPairs([...words.values()], ctx) : []
  const enough = pairs.length >= 4 ? pairs : onlyPairs(facts)
  if (subject === 'maths' || (enough.length < 4 && maths.length)) {
    return { courseId, kind: 'maths', source: { maths: maths.length ? maths : gradeMaths(grade), grade, pairs: [], sentences: [] } }
  }
  return { courseId, kind: enough === pairs ? 'words' : 'facts', source: { maths: [], grade, pairs: enough, sentences: sentencesFrom(sentences, [...words.values()], ctx) } }
}

/** The games of the course that is open, each with the learner's best in it. */
export async function arcadeView(userId: number, lang: Lang): Promise<ArcadeView> {
  const at = await arcadeSource(userId, lang)
  if (!at) return { kind: 'facts', games: [], tug: false }
  const rows = await useDb().select({ game: G.game, best: max(G.score) }).from(G)
    .where(and(eq(G.userId, userId), eq(G.courseId, at.courseId), isNotNull(G.finishedAt))).groupBy(G.game)
  const games = gamesOf(at.source)
  return { kind: at.kind, games: games.map(game => ({ game, best: rows.find(r => r.game === game)?.best ?? 0 })), tug: games.length > 0 }
}

/** Starts a round. What was started and left is forgotten after a day. */
export async function startArcade(userId: number, game: ArcadeGame, lang: Lang): Promise<ArcadeRound> {
  const at = await arcadeSource(userId, lang)
  const items = at ? arcadeItems(game, at.source, Math.random) : []
  if (!at || !items.length) throw createError({ statusCode: 409, statusMessage: 'empty_level' })
  const db = useDb()
  await db.delete(G).where(and(eq(G.userId, userId), isNull(G.finishedAt), lt(G.startedAt, ago(24 * 3600_000))))
  const [row] = await db.insert(G).values({ userId, courseId: at.courseId, game, items }).returning({ id: G.id })
  return { id: row!.id, game, items }
}

/** XP and the streak for a round: for so many answers of it, and so many rounds a day. */
async function pay(tx: Tx, userId: number, r: { correct: number, answered: number, seconds: number }): Promise<ArcadePaid> {
  const [user] = await tx.select({ day: schema.users.lastActiveDay }).from(schema.users).where(eq(schema.users.id, userId)).for('update')
  const today = tashkentDay()
  const paid = await tx.$count(G, and(eq(G.userId, userId), gt(G.xp, 0), gte(G.finishedAt, new Date(`${today}T00:00:00+05:00`))))
  const capped = paid >= ARCADE_PAID_ROUNDS
  const xp = capped ? 0 : Math.min(r.correct, ARCADE_XP_ANSWERS) * await xpFactor(tx, userId)
  // A round without one right answer is not a day of learning.
  if (r.correct) await touchDay(tx, userId, { solved: r.answered, correct: r.correct, xp, seconds: r.seconds })
  const [u] = await tx.select({ streak: schema.users.streak }).from(schema.users).where(eq(schema.users.id, userId))
  return { xp, streak: u?.streak ?? 0, streakUp: r.correct > 0 && user?.day !== today, capped }
}

/** Scores the moves of a round against what was asked, and pays it once. */
export async function finishArcade(userId: number, id: number, moves: (ArcadeMove | null)[], left: number): Promise<ArcadeResult> {
  return useDb().transaction(async (tx) => {
    const mine = and(eq(G.id, id), eq(G.userId, userId))
    const [round] = await tx.select().from(G).where(mine).for('update')
    if (!round?.items || round.game === 'tug') throw createError({ statusCode: 409, statusMessage: 'finished' })
    const seconds = Math.min(900, (Date.now() - round.startedAt.getTime()) / 1000)
    const whole = ARCADE_SECONDS[round.game]
    const { score, correct, answered } = arcadeScore(round.game, round.items, moves, Math.min(left, whole - seconds + 5))
    const [before] = await tx.select({ best: max(G.score) }).from(G).where(and(eq(G.userId, userId), eq(G.courseId, round.courseId), eq(G.game, round.game), isNotNull(G.finishedAt)))
    const paid = await pay(tx, userId, { correct, answered, seconds: whole ? Math.min(whole + 30, seconds) : seconds })
    await tx.update(G).set({ items: null, score, correct, answered, xp: paid.xp, finishedAt: new Date() }).where(mine)
    const best = before?.best ?? 0
    return { score, correct, answered, best: Math.max(best, score), record: score > best, ...paid }
  })
}

// ---------- Tug of war ----------

const noRoom = () => createError({ statusCode: 404, statusMessage: 'no_room' })
const starting = () => {
  const at = Date.now() + TUG_READY_MS
  return { startsAt: new Date(at), endsAt: new Date(at + TUG_SECONDS * 1000) }
}
async function newTug(db: Pick<Db, 'insert'>, userId: number, lang: Lang, more: Partial<typeof T.$inferInsert> = {}, bot = false) {
  const at = await arcadeSource(userId, lang)
  const questions = at ? tugQuestions(at.source, Math.random) : []
  if (!at || !questions.length) throw createError({ statusCode: 409, statusMessage: 'empty_level' })
  const [row] = await db.insert(T).values({ courseId: at.courseId, lang, questions, leftId: userId, ...more, ...(bot ? { bot: botMoves(questions, Math.random), ...starting() } : {}) }).returning({ id: T.id })
  return row!.id
}

/** Looks for a rival, opens a room for a friend, joins one, or starts against the bot. */
export async function startTug(userId: number, mode: 'random' | 'friend' | 'join' | 'bot', lang: Lang, code?: string): Promise<number> {
  const db = useDb()
  await db.delete(T).where(lt(T.createdAt, ago(24 * 3600_000)))
  // Whoever starts something new is not waiting in an earlier room any more.
  await db.delete(T).where(and(eq(T.leftId, userId), isNull(T.startsAt)))
  const join = { rightId: userId, rightSeen: new Date() }
  if (mode === 'join') {
    const room = await db.transaction(async (tx) => {
      const [m] = await tx.select().from(T).where(and(eq(T.code, code ?? ''), isNull(T.startsAt), isNull(T.rightId), gt(T.createdAt, ago(3600_000)))).limit(1).for('update')
      if (!m) return null
      // A host who is away, sending the code on, starts the match by coming back.
      await tx.update(T).set({ ...join, ...(m.leftSeen > ago(TUG_GONE_MS) ? starting() : {}) }).where(eq(T.id, m.id))
      return m.id
    })
    if (!room) throw noRoom()
    return room
  }
  if (mode === 'random') {
    const at = await arcadeSource(userId, lang)
    const found = at && await db.transaction(async (tx) => {
      const [m] = await tx.select({ id: T.id }).from(T)
        .where(and(eq(T.courseId, at.courseId), eq(T.lang, lang), isNull(T.code), isNull(T.startsAt), isNull(T.rightId), ne(T.leftId, userId), gt(T.leftSeen, ago(TUG_GONE_MS))))
        .orderBy(asc(T.createdAt)).limit(1).for('update', { skipLocked: true })
      if (m) await tx.update(T).set({ ...join, ...starting() }).where(eq(T.id, m.id))
      return m?.id
    })
    return found || newTug(db, userId, lang)
  }
  if (mode === 'bot') return newTug(db, userId, lang, {}, true)
  const taken = new Set((await db.select({ code: T.code }).from(T).where(and(isNull(T.startsAt), isNotNull(T.code)))).map(r => r.code))
  let free = tugCode(Math.random)
  for (let i = 0; i < 50 && taken.has(free); i++) free = tugCode(Math.random)
  return newTug(db, userId, lang, { code: free })
}

export type TugCall = { do: 'sync', answers: number[], /** The questions are there already. */ known: boolean } | { do: 'bot' } | { do: 'leave' } | { do: 'rematch' }

/**
 * One call of a player, about once a second: their answers so far, or what they pressed. It answers
 * with the match as it is now for them. What the clock brings (the bot, the start, the end and its
 * XP) happens when the first of the two asks.
 */
export async function tugTurn(userId: number, id: number, call: TugCall): Promise<TugView> {
  return useDb().transaction(async (tx) => {
    const [m] = await tx.select().from(T).where(eq(T.id, id)).for('update')
    if (!m || (m.leftId !== userId && m.rightId !== userId)) throw noRoom()
    const isLeft = m.leftId === userId
    const now = Date.now()
    const set: Partial<Tug> = isLeft ? { leftSeen: new Date(now) } : { rightSeen: new Date(now) }
    const save = (more: Partial<Tug>) => Object.assign(set, more)
    const started = m.startsAt?.getTime() ?? null
    const early = () => !!m.endsAt && started !== null && m.endsAt.getTime() < started + TUG_SECONDS * 1000
    const over = () => !!m.endsAt && now >= m.endsAt.getTime() + (early() ? 0 : TUG_GRACE_MS)

    if (call.do === 'sync' && started !== null && !over()) {
      const had = isLeft ? m.leftAnswers : m.rightAnswers
      const answers = [...had, ...call.answers.slice(had.length)].slice(0, Math.min(m.questions.length, tugPossible(now - started)))
      if (answers.length > had.length) save(isLeft ? { leftAnswers: answers } : { rightAnswers: answers })
    }
    if (call.do === 'leave') {
      if (started === null && isLeft) {
        await tx.delete(T).where(eq(T.id, id))
        throw noRoom()
      }
      if (started === null) save({ rightId: null, rightSeen: null })
      else save({ ...(isLeft ? { leftGone: true } : { rightGone: true }), ...(over() ? {} : { endsAt: new Date(now) }) })
    }
    if (started === null) {
      const other = isLeft ? m.rightSeen : m.leftSeen
      if (m.rightId && other && now - other.getTime() < TUG_GONE_MS && call.do !== 'leave') save(starting())
      const alone = !m.rightId && isLeft && (call.do === 'bot' || (!m.code && now - m.createdAt.getTime() >= TUG_BOT_AFTER_MS))
      if (alone) save({ bot: botMoves(m.questions, Math.random), code: null, ...starting() })
    }
    if (call.do === 'rematch' && over() && !m.nextId) {
      save(isLeft ? { leftAgain: true } : { rightAgain: true })
      if (m.bot) save({ nextId: await newTug(tx, userId, m.lang as Lang, {}, true) })
      else if ((isLeft ? m.rightAgain : m.leftAgain) && m.rightId) save({ nextId: await newTug(tx, m.leftId, m.lang as Lang, { rightId: m.rightId, rightSeen: new Date(now), ...starting() }) })
    }

    const mine = set.leftAnswers ?? set.rightAnswers ?? (isLeft ? m.leftAnswers : m.rightAnswers)
    const done = over()
    let paid = isLeft ? m.leftPaid : m.rightPaid
    if (done && !paid && call.do !== 'leave') {
      const correct = tugRight(m.questions, mine)
      paid = await pay(tx, userId, { correct, answered: mine.length, seconds: Math.min(TUG_SECONDS, (m.endsAt!.getTime() - started!) / 1000) })
      await tx.insert(G).values({ userId, courseId: m.courseId, game: 'tug', score: correct, correct, answered: mine.length, xp: paid.xp, startedAt: m.startsAt!, finishedAt: new Date(now) })
      save(isLeft ? { leftPaid: paid } : { rightPaid: paid })
    }
    await tx.update(T).set(set).where(eq(T.id, id))
    Object.assign(m, set)

    const rivalId = isLeft ? m.rightId : m.leftId
    const people = new Map((await tx.select({ id: schema.users.id, name: schema.users.name, avatar: schema.users.avatar, xp: schema.users.xp }).from(schema.users)
      .where(inArray(schema.users.id, [userId, ...(rivalId ? [rivalId] : [])]))).map(u => [u.id, { name: u.name, avatar: u.avatar ?? '', xp: u.xp, bot: false }]))
    const [startsIn, endsIn] = [m.startsAt, m.endsAt].map(at => (at ? Math.max(0, at.getTime() - now) : 0))
    const reached = m.startsAt ? Math.min(now, m.endsAt!.getTime()) - m.startsAt.getTime() : 0
    const theirs = m.bot ? m.bot.filter(([at]) => at <= reached).map(([, a]) => a) : isLeft ? m.rightAnswers : m.leftAnswers
    const [again, theyAgain] = isLeft ? [m.leftAgain, m.rightAgain] : [m.rightAgain, m.leftAgain]
    const seen = isLeft ? m.rightSeen : m.leftSeen
    const gone = (isLeft ? m.rightGone : m.leftGone) || (!m.bot && !!seen && now - seen.getTime() > TUG_REMATCH_MS)
    return {
      id: m.id,
      phase: done ? 'over' : m.startsAt ? 'playing' : m.code || m.rightId ? 'hosting' : 'searching',
      code: m.startsAt ? null : m.code,
      botIn: m.startsAt || m.code ? 0 : Math.max(0, m.createdAt.getTime() + TUG_BOT_AFTER_MS - now),
      startsIn: startsIn!,
      endsIn: endsIn!,
      questions: m.startsAt && !(call.do === 'sync' && call.known) ? m.questions : [],
      answers: mine,
      me: people.get(userId)!,
      rival: m.bot ? { name: '', avatar: '', xp: 0, bot: true } : (rivalId && people.get(rivalId)) || null,
      mine: tugRight(m.questions, mine),
      theirs: tugRight(m.questions, theirs),
      left: done && (isLeft ? m.rightGone : m.leftGone) && early(),
      rematch: !done ? 'none' : m.nextId ? 'waiting' : gone ? 'declined' : again ? 'waiting' : theyAgain ? 'asked' : 'none',
      next: m.nextId,
      paid
    }
  })
}
