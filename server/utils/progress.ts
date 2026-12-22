/** Today's activity row, XP and the streak. All writes go through one transaction passed in by the caller. */
import { eq, sql } from 'drizzle-orm'
import type { Db } from './db'

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0] | Db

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
