/**
 * Contests: the daily challenge, PIN-code rooms and one-on-one duels. Each player works through
 * the same multiple-choice questions at their own pace; every question has a time limit measured
 * from when the server handed it out, and fast right answers earn more points.
 */
import { and, asc, desc, eq, gte, inArray, isNotNull, ne, sql } from 'drizzle-orm'

type Play = typeof schema.plays.$inferSelect
type Room = typeof schema.rooms.$inferSelect

/** Extra time allowed after a question's limit for the network. */
const LATE_MS = 2_000

/** A stable hash, for picking the same daily questions for everyone. */
function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Questions fit for a quick contest: the schools' bank, one answer, no reading passage. */
const contestable = () => and(
  eq(schema.questions.status, 'published'),
  eq(schema.questions.type, 'single'),
  sql`${schema.questions.exams} && array['pm','ax','mu']::text[]`,
  sql`${schema.questions.content}->'uz'->>'passage' is null`
)

/** Random published multiple-choice questions, optionally from one topic (and its children). */
export async function contestQuestions(count: number, topicId?: number | null) {
  const topics = topicId ? await topicFamily(topicId) : null
  const rows = await useDb().select({ id: schema.questions.id }).from(schema.questions)
    .where(and(contestable(), topics ? inArray(schema.questions.topicId, topics) : undefined))
    .orderBy(sql`random()`).limit(count)
  if (rows.length < Math.min(count, 3)) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
  return rows.map(r => r.id)
}

/** The day's challenge questions: the same for everyone, picked by the date. */
export async function dailyQuestions(day: string) {
  const rows = await useDb().select({ id: schema.questions.id }).from(schema.questions)
    .where(contestable())
    .orderBy(asc(schema.questions.id))
  const ids = rows.map(r => r.id)
  const out: number[] = []
  let h = hash(`daily:${day}`)
  while (out.length < Math.min(DAILY_SIZE, ids.length)) {
    const id = ids[h % ids.length]!
    if (!out.includes(id)) out.push(id)
    h = hash(`${h}`)
  }
  return out
}

export async function ownPlay(userId: number, id: number) {
  const [p] = await useDb().select().from(schema.plays).where(and(eq(schema.plays.id, id), eq(schema.plays.userId, userId)))
  if (!p) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return p
}

async function roomOf(play: Play) {
  if (!play.roomId) return null
  const [r] = await useDb().select().from(schema.rooms).where(eq(schema.rooms.id, play.roomId))
  return r ?? null
}

/** Seconds per question for a play. */
function limitOf(play: Play, room: Room | null) {
  return (room?.perQuestion ?? DAILY_SECONDS) * 1000
}

/** Hands out the next question and starts its clock (asking again returns the same one). */
export async function nextQuestion(play: Play, lang: string) {
  if (play.finishedAt) throw createError({ statusCode: 409, statusMessage: 'finished' })
  const room = await roomOf(play)
  if (room && room.status === 'lobby') throw createError({ statusCode: 409, statusMessage: 'not_started' })
  const index = play.answers.length
  const qid = play.questionIds[index]
  if (qid === undefined) throw createError({ statusCode: 409, statusMessage: 'finished' })
  let shownAt = play.shownAt
  if (play.shownIdx !== index || !shownAt) {
    shownAt = new Date()
    await useDb().update(schema.plays).set({ shownIdx: index, shownAt }).where(eq(schema.plays.id, play.id))
  }
  const [q] = await questionsByIds([qid])
  const limit = limitOf(play, room)
  return {
    index,
    total: play.questionIds.length,
    score: play.score,
    limitMs: limit,
    leftMs: Math.max(0, limit - (Date.now() - shownAt.getTime())),
    question: toPublic(q!, lang)
  }
}

/** Marks the answer to the question on screen (a missing or late answer scores nothing). */
export async function answerQuestion(play: Play, given: Given | null, lang: string) {
  if (play.finishedAt) throw createError({ statusCode: 409, statusMessage: 'finished' })
  const index = play.answers.length
  const qid = play.questionIds[index]
  if (qid === undefined || play.shownIdx !== index || !play.shownAt) throw createError({ statusCode: 409, statusMessage: 'not_shown' })
  const room = await roomOf(play)
  const limit = limitOf(play, room)
  const ms = Date.now() - play.shownAt.getTime()
  const [q] = await questionsByIds([qid])
  const mark = ms > limit + LATE_MS ? { correct: false } : markAnswer(q!.answer, given)
  const points = answerPoints(mark.correct, ms, limit)
  const answers = [...play.answers, { q: qid, correct: mark.correct, ms: Math.min(ms, limit), points }]
  const done = answers.length >= play.questionIds.length
  const db = useDb()
  // Guarded by the answer count, so a double tap cannot mark the same question twice.
  const [row] = await db.update(schema.plays).set({
    answers,
    score: play.score + points,
    correct: play.correct + (mark.correct ? 1 : 0),
    total: answers.length,
    shownAt: null
  }).where(and(eq(schema.plays.id, play.id), sql`jsonb_array_length(${schema.plays.answers}) = ${index}`)).returning()
  if (!row) throw createError({ statusCode: 409, statusMessage: 'not_shown' })
  const xp = mark.correct ? CONTEST_XP * await xpFactor(db, play.userId) : 0
  await db.transaction(async (tx) => {
    await touchDay(tx, play.userId, { solved: 1, correct: mark.correct ? 1 : 0, seconds: Math.min(ms, limit) / 1000, xp })
    if (xp) await tx.update(schema.plays).set({ xp: sql`${schema.plays.xp} + ${xp}` }).where(eq(schema.plays.id, play.id))
  })
  let coins = 0
  if (done) coins = await finishPlay(row, room)
  const text = pickLang(q!.content, lang)
  return {
    correct: mark.correct,
    points,
    score: row.score,
    key: choiceKey(q!.answer),
    answer: describeAnswer(q!.answer, q!.type, text),
    done,
    coins
  }
}

/** Closes a play; the daily challenge pays its coins at once, rooms and duels when they end. */
async function finishPlay(play: Play, room: Room | null) {
  const db = useDb()
  await db.update(schema.plays).set({ finishedAt: new Date() }).where(and(eq(schema.plays.id, play.id), sql`${schema.plays.finishedAt} is null`))
  if (play.kind === 'daily') return (await claimOnce(play.userId, `d:${play.ref}`, DAILY_COINS)) ? DAILY_COINS : 0
  if (room) await settleRoom(room)
  return 0
}

// ---------- Rooms and duels ----------

/** A free PIN among rooms that are still open. */
async function freePin() {
  const db = useDb()
  for (let i = 0; i < 20; i++) {
    const pin = makePin()
    const [taken] = await db.select({ id: schema.rooms.id }).from(schema.rooms).where(and(eq(schema.rooms.pin, pin), ne(schema.rooms.status, 'done')))
    if (!taken) return pin
  }
  throw createError({ statusCode: 503, statusMessage: 'Try again' })
}

export async function createRoom(hostId: number, input: { topicId: number | null, size: number, seconds: number }) {
  const db = useDb()
  const questionIds = await contestQuestions(input.size, input.topicId)
  const pin = await freePin()
  const [room] = await db.insert(schema.rooms).values({ kind: 'pin', pin, hostId, topicId: input.topicId, questionIds, perQuestion: input.seconds }).returning()
  await joinRoom(hostId, room!)
  return room!
}

/** Adds a player to a room (joining twice is fine). */
export async function joinRoom(userId: number, room: Room) {
  await useDb().insert(schema.plays).values({ userId, kind: 'room', ref: `r${room.id}`, roomId: room.id, questionIds: room.questionIds })
    .onConflictDoNothing()
}

export async function roomByPin(pin: string) {
  const [room] = await useDb().select().from(schema.rooms)
    .where(and(eq(schema.rooms.pin, pin), eq(schema.rooms.kind, 'pin'), ne(schema.rooms.status, 'done')))
    .orderBy(desc(schema.rooms.id)).limit(1)
  return room ?? null
}

/**
 * Random match: joins a duel that someone else is waiting in, or opens one and waits. A waiting
 * duel is taken by one player only (row lock), and a bot steps in after MATCH_WAIT_MS.
 */
export async function findDuel(userId: number) {
  const db = useDb()
  // Back to a duel this student is already in and still playing.
  const [mine] = await db.select({ id: schema.rooms.id }).from(schema.rooms)
    .innerJoin(schema.plays, eq(schema.plays.roomId, schema.rooms.id))
    .where(and(eq(schema.rooms.kind, 'duel'), ne(schema.rooms.status, 'done'), eq(schema.plays.userId, userId), sql`${schema.plays.finishedAt} is null`, gte(schema.rooms.createdAt, new Date(Date.now() - 10 * 60_000))))
    .limit(1)
  if (mine) return mine.id
  const joined = await db.transaction(async (tx) => {
    const [open] = await tx.select().from(schema.rooms)
      .where(and(eq(schema.rooms.kind, 'duel'), eq(schema.rooms.status, 'lobby'), ne(schema.rooms.hostId, userId), gte(schema.rooms.createdAt, new Date(Date.now() - MATCH_WAIT_MS))))
      .orderBy(asc(schema.rooms.id)).limit(1).for('update', { skipLocked: true })
    if (!open) return null
    await tx.update(schema.rooms).set({ status: 'live', startedAt: new Date() }).where(eq(schema.rooms.id, open.id))
    await tx.insert(schema.plays).values({ userId, kind: 'room', ref: `r${open.id}`, roomId: open.id, questionIds: open.questionIds }).onConflictDoNothing()
    return open.id
  })
  if (joined) return joined
  const questionIds = await contestQuestions(DUEL_SIZE)
  const [room] = await db.insert(schema.rooms).values({ kind: 'duel', hostId: userId, questionIds, perQuestion: DUEL_SECONDS }).returning()
  await joinRoom(userId, room!)
  return room!.id
}

/** Lazy room upkeep on every read: a bot for a lonely duel, closing finished or stale rooms. */
async function tickRoom(room: Room) {
  const db = useDb()
  if (room.kind === 'duel' && room.status === 'lobby' && Date.now() - room.createdAt.getTime() > MATCH_WAIT_MS) {
    const bot = botResult(room.questionIds.length, room.perQuestion * 1000)
    const [r] = await db.update(schema.rooms).set({ bot, status: 'live', startedAt: new Date() })
      .where(and(eq(schema.rooms.id, room.id), eq(schema.rooms.status, 'lobby'))).returning()
    return r ?? room
  }
  if (room.status === 'live' && room.startedAt) {
    // Everyone has had time for every question (plus a minute): close the room.
    const end = room.startedAt.getTime() + room.questionIds.length * (room.perQuestion * 1000 + 5_000) + 60_000
    if (Date.now() > end) return settleRoom(room, true)
  }
  if (room.status === 'lobby' && Date.now() - room.createdAt.getTime() > 3 * 60 * 60_000) {
    await db.update(schema.rooms).set({ status: 'done' }).where(eq(schema.rooms.id, room.id))
    return { ...room, status: 'done' as const }
  }
  return room
}

/** Ends a room once every player is done (or when forced), paying coins to the winners. */
async function settleRoom(room: Room, force = false) {
  const db = useDb()
  const players = await db.select().from(schema.plays).where(eq(schema.plays.roomId, room.id))
  if (!force && players.some(p => !p.finishedAt)) return room
  const [r] = await db.update(schema.rooms).set({ status: 'done' }).where(and(eq(schema.rooms.id, room.id), ne(schema.rooms.status, 'done'))).returning()
  if (!r) return { ...room, status: 'done' as const }
  const ranked = [...players].sort((a, b) => b.score - a.score || a.id - b.id)
  if (room.kind === 'duel') {
    const top = ranked[0]
    const beatsBot = !room.bot || (top && top.score > room.bot.score)
    const clear = ranked.length < 2 || (top && top.score > ranked[1]!.score)
    if (top && top.score > 0 && beatsBot && clear) await claimOnce(top.userId, `r:${room.id}`, DUEL_COINS)
  } else if (ranked.length >= 3) {
    for (const [i, p] of ranked.slice(0, ROOM_COINS.length).entries()) {
      if (p.score > 0) await claimOnce(p.userId, `r:${room.id}`, ROOM_COINS[i]!)
    }
  }
  return r
}

/** A room as a player sees it: status, PIN, the players and the live table. */
export async function roomView(userId: number, roomId: number) {
  const db = useDb()
  const [found] = await db.select().from(schema.rooms).where(eq(schema.rooms.id, roomId))
  if (!found) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const room = await tickRoom(found)
  const players = await db.select({
    id: schema.plays.id,
    userId: schema.plays.userId,
    name: schema.users.name,
    score: schema.plays.score,
    correct: schema.plays.correct,
    answered: schema.plays.total,
    finished: isNotNull(schema.plays.finishedAt)
  }).from(schema.plays)
    .innerJoin(schema.users, eq(schema.users.id, schema.plays.userId))
    .where(eq(schema.plays.roomId, room.id))
    .orderBy(desc(schema.plays.score), asc(schema.plays.id))
  const me = players.find(p => p.userId === userId)
  if (!me) throw createError({ statusCode: 403, statusMessage: 'not_in_room' })
  const table = players.map(p => ({ key: `p${p.id}`, name: p.name, score: p.score, correct: p.correct, answered: p.answered, finished: !!p.finished, me: p.userId === userId, bot: false }))
  if (room.bot) {
    // The bot's score shows up as the players move through the questions.
    const progress = room.status === 'done' ? 1 : Math.min(1, Math.max(...players.map(p => p.answered)) / room.questionIds.length)
    table.push({ key: 'bot', name: room.bot.name, score: Math.round(room.bot.score * progress), correct: Math.round(room.bot.correct * progress), answered: Math.round(room.questionIds.length * progress), finished: progress >= 1, me: false, bot: true })
    table.sort((a, b) => b.score - a.score)
  }
  const [prize] = room.status === 'done'
    ? await db.select({ coins: schema.claims.coins }).from(schema.claims).where(and(eq(schema.claims.userId, userId), eq(schema.claims.key, `r:${room.id}`)))
    : []
  return {
    id: room.id,
    kind: room.kind,
    pin: room.pin,
    status: room.status,
    host: room.hostId === userId,
    size: room.questionIds.length,
    perQuestion: room.perQuestion,
    waitMs: room.kind === 'duel' && room.status === 'lobby' ? Math.max(0, MATCH_WAIT_MS - (Date.now() - room.createdAt.getTime())) : 0,
    playId: me.id,
    myFinished: !!me.finished,
    coins: prize?.coins ?? 0,
    players: table
  }
}

export async function startRoom(userId: number, roomId: number) {
  const [r] = await useDb().update(schema.rooms).set({ status: 'live', startedAt: new Date() })
    .where(and(eq(schema.rooms.id, roomId), eq(schema.rooms.hostId, userId), eq(schema.rooms.status, 'lobby'), eq(schema.rooms.kind, 'pin'))).returning()
  if (!r) throw createError({ statusCode: 409, statusMessage: 'not_host' })
  return r
}
