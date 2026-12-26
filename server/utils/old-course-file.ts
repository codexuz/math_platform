/** Course files saved while courses had levels (versions 1 and 2), read as they are now. Free of Nuxt so tests can import it. */
import type { Localized } from '../../shared/utils/bank'

interface OldLevel { title?: Localized, grade?: number | null, units?: unknown[], mocks?: { title?: Localized }[] }

/**
 * Joins the levels of a file into one course: their units and mock tests in order. With several levels,
 * a mock test takes the name of its level, as names repeat from level to level, and every lesson is
 * open, as the start of each level was. Anything else is returned as it came.
 */
export function joinLevels(v: unknown): unknown {
  if (!v || typeof v !== 'object' || !('levels' in v) || !Array.isArray(v.levels)) return v
  const { levels, course, ...file } = v as { levels: OldLevel[], course?: object }
  const grades = new Set(levels.map(l => l.grade ?? null))
  const several = levels.filter(l => l.units?.length).length > 1
  const named = (t: Localized | undefined, level: Localized | undefined) => t && level && Object.fromEntries(Object.entries(t).filter(([, s]) => s).map(([lang, s]) => [lang, `${s} (${level[lang as keyof Localized] ?? level.uz})`.slice(0, 160)]))
  return {
    ...file,
    course: { ...course, grade: grades.size === 1 ? [...grades][0] : null, ...(several ? { sequential: false } : {}) },
    units: levels.flatMap(l => l.units ?? []),
    mocks: levels.flatMap(l => (l.mocks ?? []).map(m => (levels.length > 1 ? { ...m, title: named(m.title, l.title) ?? m.title } : m)))
  }
}
