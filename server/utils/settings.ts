import { eq } from 'drizzle-orm'

const cache = new Map<string, { value: unknown, at: number }>()

/** A setting merged over its defaults; read from the database at most every 10 seconds. */
export async function getSetting<T extends object>(key: string, defaults: T): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < 10_000) return { ...defaults, ...(hit.value as Partial<T>) }
  const [row] = await useDb().select({ value: schema.settings.value }).from(schema.settings).where(eq(schema.settings.key, key))
  cache.set(key, { value: row?.value ?? {}, at: Date.now() })
  return { ...defaults, ...((row?.value ?? {}) as Partial<T>) }
}

export async function setSetting(key: string, value: object, userId: number | null) {
  await useDb().insert(schema.settings).values({ key, value: value as Record<string, unknown>, updatedBy: userId })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: value as Record<string, unknown>, updatedBy: userId, updatedAt: new Date() } })
  cache.delete(key)
}
