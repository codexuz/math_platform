/**
 * The website's translations (i18n/locales/*.json); the learning path's, which the website shows
 * under `g.`, need no prefix here (i18n/locales/game.*.json). Both have
 * `{name}` placeholders. The language follows the account, else the phone, else Uzbek.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import uz from '@site/i18n/locales/uz.json'
import ru from '@site/i18n/locales/ru.json'
import en from '@site/i18n/locales/en.json'
import gameUz from '@site/i18n/locales/game.uz.json'
import gameRu from '@site/i18n/locales/game.ru.json'
import gameEn from '@site/i18n/locales/game.en.json'

export type Locale = 'uz' | 'ru' | 'en'
export const LOCALES: { code: Locale, label: string }[] = [
  { code: 'uz', label: 'O‘zbekcha' },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
]
type Dict = Record<string, unknown>
const SITE: Record<Locale, Dict> = { uz, ru, en }
const GAME = { uz: gameUz.g, ru: gameRu.g, en: gameEn.g }

function lookup(dict: Dict, key: string): string | undefined {
  let v: unknown = dict
  for (const part of key.split('.')) v = (v as Dict | undefined)?.[part]
  return typeof v === 'string' ? v : undefined
}

export function deviceLocale(): Locale {
  const lang = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2)
  return lang === 'ru' || lang === 'en' ? lang : 'uz'
}

type T = (key: string, vars?: Record<string, string | number>) => string
const Ctx = createContext<{ locale: Locale, setLocale: (l: Locale) => void, t: T }>(null!)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(deviceLocale)
  const t = useCallback<T>((key, vars) => {
    const raw = lookup(GAME[locale], key) ?? lookup(SITE[locale], key) ?? lookup(GAME.uz, key) ?? lookup(SITE.uz, key) ?? key
    return vars ? raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : raw
  }, [locale])
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)

/** Picks the visitor's language from a { uz, ru, en } value. */
export const pick = (v: { uz?: string, ru?: string, en?: string } | null | undefined, l: Locale) => (v ? v[l] || v.uz || '' : '')

/** One of a list of texts (praise, daily goals, months), chosen by `i`. */
export function pickText(l: Locale, group: 'right' | 'goals' | 'months', i: number): string {
  const list = group === 'right' ? GAME[l].play.right : GAME[l].start[group]
  return list[i % list.length]!
}
