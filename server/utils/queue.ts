/**
 * Background jobs for work too long for a request: turning uploads into WebP, generating test
 * variants, importing question banks. Every job is a row in `jobs` (what, how far, the outcome),
 * which the admin Jobs page reads. With REDIS_URL set, BullMQ carries the job ids to workers, with
 * retries and backoff, so several app containers share the load; without Redis the app runs jobs
 * itself, one or two at a time. QUEUE_WORKER=false makes an instance only add jobs, never run them.
 */
import { Queue, Worker } from 'bullmq'
import { Redis as IORedis } from 'ioredis'
import { and, eq, inArray, lt, sql } from 'drizzle-orm'

export interface JobContext<D> {
  id: number
  data: D
  /** 0–100; written to the row at most every half second. */
  progress: (pct: number) => Promise<void>
}
export type JobHandler<D = Record<string, unknown>> = (ctx: JobContext<D>) => Promise<Record<string, unknown> | undefined>

const QUEUE = 'mathmee'
const ATTEMPTS = 3
const handlers = new Map<string, JobHandler<never>>()

export interface JobDefinition { type: string, handler: JobHandler<never> }

/** A job type and what it does; the queue plugin registers each one. */
export const defineJob = <D>(type: string, handler: JobHandler<D>): JobDefinition => ({ type, handler: handler as JobHandler<never> })

export function registerJobs(defs: JobDefinition[]) {
  for (const d of defs) handlers.set(d.type, d.handler)
}

/**
 * A Redis client for BullMQ. A worker blocks on Redis, so its requests may wait as long as they need;
 * adding a job gives up after a few tries, so a request never hangs while Redis is down.
 */
function redis(worker: boolean) {
  return new IORedis(process.env.REDIS_URL!, worker ? { maxRetriesPerRequest: null } : { maxRetriesPerRequest: 3, connectTimeout: 5000 })
}

export const queueDriver = () => (process.env.REDIS_URL ? 'redis' : 'memory') as 'redis' | 'memory'

let queue: Queue | null = null
function bull() {
  if (!queue) queue = new Queue(QUEUE, { connection: redis(false) })
  return queue
}

// In-process runner, used without Redis.
const waiting: number[] = []
let running = 0
const concurrency = () => Math.max(1, Number(process.env.QUEUE_CONCURRENCY || 2))
let localWorker = false
function pump() {
  if (!localWorker) return
  while (running < concurrency() && waiting.length) {
    const id = waiting.shift()!
    running++
    void runJob(id, 1, 1).catch(() => {}).finally(() => {
      running--
      pump()
    })
  }
}

/** Adds a job and returns its row; it runs as soon as a worker is free. */
export async function enqueue<D extends Record<string, unknown>>(type: string, data: D, createdBy?: number | null) {
  if (!handlers.has(type)) throw createError({ statusCode: 400, statusMessage: `Unknown job type ${type}` })
  const [row] = await useDb().insert(schema.jobs).values({ type, data, createdBy: createdBy ?? null }).returning()
  await dispatch(row!.id)
  return row!
}

/** Hands an existing job (new or failed) to the queue again. */
export async function dispatch(id: number) {
  if (queueDriver() === 'redis') {
    // A fresh BullMQ id each time, so a retried job is not mistaken for the finished one.
    await bull().add('run', { id }, { jobId: `${id}-${Date.now()}`, attempts: ATTEMPTS, backoff: { type: 'exponential', delay: 5000 }, removeOnComplete: 500, removeOnFail: 1000 })
  } else {
    waiting.push(id)
    pump()
  }
}

/** Runs one job: marks it active, calls its handler, stores the result or the error. */
export async function runJob(id: number, attempt: number, maxAttempts: number) {
  const db = useDb()
  const [job] = await db.select().from(schema.jobs).where(eq(schema.jobs.id, id))
  if (!job || job.status === 'done') return
  const handler = handlers.get(job.type)
  await db.update(schema.jobs).set({ status: 'active', startedAt: new Date(), attempts: sql`${schema.jobs.attempts} + 1`, error: null }).where(eq(schema.jobs.id, id))
  let last = 0
  const progress = async (pct: number) => {
    const now = Date.now()
    if (now - last < 500 && pct < 100) return
    last = now
    await db.update(schema.jobs).set({ progress: Math.max(0, Math.min(100, Math.round(pct))) }).where(eq(schema.jobs.id, id))
  }
  try {
    if (!handler) throw new Error(`No handler for ${job.type}`)
    const result = await handler({ id, data: job.data as never, progress })
    await db.update(schema.jobs).set({ status: 'done', progress: 100, result: result ?? {}, finishedAt: new Date() }).where(eq(schema.jobs.id, id))
  } catch (e) {
    const final = attempt >= maxAttempts
    const message = e instanceof Error ? e.message : String(e)
    await db.update(schema.jobs).set({ status: final ? 'failed' : 'queued', error: message.slice(0, 2000), finishedAt: final ? new Date() : null }).where(eq(schema.jobs.id, id))
    throw e
  }
}

let worker: Worker | null = null

/** Starts taking jobs in this process. */
export async function startWorker() {
  if (queueDriver() === 'redis') {
    if (worker) return
    worker = new Worker(QUEUE, async j => runJob(Number(j.data.id), j.attemptsMade + 1, j.opts.attempts ?? 1), { connection: redis(true), concurrency: concurrency() })
    worker.on('error', e => console.error('[queue]', e.message))
    return
  }
  localWorker = true
  // Jobs left over from the last run: queued ones start again, ones cut off mid-way start over.
  const db = useDb()
  const left = await db.update(schema.jobs).set({ status: 'queued' })
    .where(inArray(schema.jobs.status, ['queued', 'active'])).returning({ id: schema.jobs.id })
  for (const j of left.sort((a, b) => a.id - b.id)) waiting.push(j.id)
  pump()
}

export async function stopWorker() {
  localWorker = false
  await worker?.close()
  await queue?.close()
  worker = null
  queue = null
}

/** Drops finished jobs older than `days` so the table stays small. */
export async function pruneJobs(days = 30) {
  await useDb().delete(schema.jobs).where(and(inArray(schema.jobs.status, ['done', 'failed']), lt(schema.jobs.createdAt, new Date(Date.now() - days * 86400_000))))
  // Usage events older than the statistics look back are dropped too.
  await useDb().delete(schema.events).where(lt(schema.events.createdAt, new Date(Date.now() - EVENTS_KEEP_DAYS * 86400_000)))
}
