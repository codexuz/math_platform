/**
 * What an answer changes for the student: mastery of the topic, the mistakes list, today's
 * activity row, XP and the streak. All writes go through one transaction passed in by the caller.
 */
import { and, eq, isNull, sql } from 'drizzle-orm'
import type { Db } from './db'

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0] | Db

export async function updateMastery(tx: Tx, userId: number, topicId: number, share: number, difficulty: number) {
  const [row] = await tx.select().from(schema.mastery).where(and(eq(schema.mastery.userId, userId), eq(schema.mastery.topicId, topicId)))
  const level = nextMastery(row?.level ?? 0, share, difficulty)
  const correct = share >= 1 ? 1 : 0
  await tx.insert(schema.mastery).values({ userId, topicId, level, seen: 1, correct })
    .onConflictDoUpdate({
      target: [schema.mastery.userId, schema.mastery.topicId],
      set: { level, seen: sql`${schema.mastery.seen} + 1`, correct: sql`${schema.mastery.correct} + ${correct}`, updatedAt: new Date() }
    })
}

export async function noteMistake(tx: Tx, userId: number, questionId: number, correct: boolean) {
  if (correct) {
    await tx.update(schema.mistakes).set({ resolvedAt: new Date() })
      .where(and(eq(schema.mistakes.userId, userId), eq(schema.mistakes.questionId, questionId), isNull(schema.mistakes.resolvedAt)))
    return
  }
  await tx.insert(schema.mistakes).values({ userId, questionId })
    .onConflictDoUpdate({
      target: [schema.mistakes.userId, schema.mistakes.questionId],
      set: { wrong: sql`${schema.mistakes.wrong} + 1`, lastWrongAt: new Date(), resolvedAt: null }
    })
}

/** Today's activity row, the XP total and the streak. */
export async function touchDay(tx: Tx, userId: number, add: { solved?: number, correct?: number, seconds?: number, xp?: number }) {
  const today = tashkentDay()
  const v = { solved: add.solved ?? 0, correct: add.correct ?? 0, seconds: Math.max(0, Math.round(add.seconds ?? 0)), xp: add.xp ?? 0 }
  await tx.insert(schema.activity).values({ userId, day: today, ...v })
    .onConflictDoUpdate({
      target: [schema.activity.userId, schema.activity.day],
      set: {
        solved: sql`${schema.activity.solved} + ${v.solved}`,
        correct: sql`${schema.activity.correct} + ${v.correct}`,
        seconds: sql`${schema.activity.seconds} + ${v.seconds}`,
        xp: sql`${schema.activity.xp} + ${v.xp}`
      }
    })
  const [u] = await tx.select({ streak: schema.users.streak, best: schema.users.bestStreak, last: schema.users.lastActiveDay, freezes: schema.users.freezes }).from(schema.users).where(eq(schema.users.id, userId))
  if (!u) return
  // Missed days are covered by streak freezes while they last.
  const { streak, used } = streakAfter(u.last, today, u.streak, u.freezes)
  await tx.update(schema.users).set({
    xp: sql`${schema.users.xp} + ${v.xp}`,
    streak,
    bestStreak: Math.max(u.best, streak),
    lastActiveDay: today,
    freezes: u.freezes - used
  }).where(eq(schema.users.id, userId))
}

/** 2 while the student's double-XP boost runs, else 1. */
export async function xpFactor(tx: Tx, userId: number) {
  const [u] = await tx.select({ until: schema.users.boostUntil }).from(schema.users).where(eq(schema.users.id, userId))
  return u?.until && u.until.getTime() > Date.now() ? 2 : 1
}
