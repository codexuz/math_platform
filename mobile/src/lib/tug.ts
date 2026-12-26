/**
 * A tug-of-war match as the app sees it. The match lives on the server: this asks for it about once a
 * second and sends the answers so far.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { TUG_REMATCH_MS, TUG_SECONDS, tugRight, type PickItem, type TugView } from '@site/shared/utils/arcade'
import { api, ApiError } from './api'

const EVERY = 1000

export function useTug(on: { over: (v: TugView) => void, gone: () => void }) {
  const [id, setId] = useState<number | null>(null)
  const [view, setView] = useState<TugView | null>(null)
  const [questions, setQuestions] = useState<PickItem[]>([])
  const [answers, setAnswers] = useState<number[]>([])
  /** The first question and the end by this phone's clock, and that clock. */
  const [span, setSpan] = useState({ from: Infinity, to: Infinity })
  const [now, setNow] = useState(0)
  const [lost, setLost] = useState(false)
  /** Counts up to ask at once. */
  const [kick, setKick] = useState(0)
  /** For what runs apart from what is drawn. */
  const at = useRef({ answers: [] as number[], known: false, over: false, heard: 0, from: Infinity, to: Infinity, flushed: false })
  const tell = useRef(on)
  useEffect(() => { tell.current = on })

  const open = useCallback((next: number | null) => {
    at.current = { answers: [], known: false, over: false, heard: Date.now(), from: Infinity, to: Infinity, flushed: false }
    setView(null)
    setQuestions([])
    setAnswers([])
    setSpan({ from: Infinity, to: Infinity })
    setLost(false)
    setId(next)
  }, [])

  const take = useCallback((v: TugView) => {
    const a = at.current
    a.heard = Date.now()
    setLost(false)
    if (v.next) return open(v.next)
    if (v.questions.length) {
      a.known = true
      setQuestions(v.questions)
    }
    if (v.phase === 'playing') {
      // The reply took a while to arrive, so the earliest reckoning is the best one.
      a.from = Math.min(a.from, a.heard + v.startsIn)
      a.to = Math.min(a.to, a.heard + v.endsIn)
      setSpan({ from: a.from, to: a.to })
    }
    setView(v)
    if (v.phase === 'over' && !a.over) {
      a.over = true
      tell.current.over(v)
    }
  }, [open])

  useEffect(() => {
    if (!id) return
    let live = true
    let timer: ReturnType<typeof setTimeout>
    async function ask() {
      let done = false
      try {
        const v = await api<TugView>(`/api/games/tug/${id}`, { body: { do: 'sync', answers: at.current.answers, known: at.current.known } })
        if (!live) return
        take(v)
        // Nothing more can come from a bot, a rival who left, or after the time for a rematch.
        done = v.phase === 'over' && (!!v.rival?.bot || v.rematch === 'declined' || Date.now() > at.current.to + TUG_REMATCH_MS + 40_000)
      } catch (e) {
        if (!live) return
        if (e instanceof ApiError && e.status === 404) return tell.current.gone()
        if (Date.now() - at.current.heard > 5000) setLost(true)
      }
      if (live && !done) timer = setTimeout(ask, EVERY)
    }
    void ask()
    return () => { live = false; clearTimeout(timer) }
  }, [id, kick, take])

  useEffect(() => {
    if (!id) return
    const clock = setInterval(() => {
      const t = Date.now()
      setNow(t)
      // The last answers go out the moment the time is up.
      if (t >= at.current.to && !at.current.flushed) {
        at.current.flushed = true
        setKick(n => n + 1)
      }
    }, 200)
    return () => clearInterval(clock)
  }, [id])

  const answer = useCallback((i: number) => {
    at.current.answers = [...at.current.answers, i]
    setAnswers(at.current.answers)
  }, [])
  const press = useCallback(async (what: 'bot' | 'rematch') => { take(await api<TugView>(`/api/games/tug/${id}`, { body: { do: what } })) }, [id, take])
  /** Tells the rival, then forgets the match. */
  const quit = useCallback(() => {
    if (id) void api(`/api/games/tug/${id}`, { body: { do: 'leave' } }).catch(() => {})
    open(null)
  }, [id, open])
  // Leaving the screen in any way leaves the match too.
  const latest = useRef(id)
  useEffect(() => { latest.current = id }, [id])
  useEffect(() => () => { if (latest.current) void api(`/api/games/tug/${latest.current}`, { body: { do: 'leave' } }).catch(() => {}) }, [])

  const phase = !id ? 'lobby' : !view ? 'loading' : view.phase !== 'playing' ? view.phase : now < span.from ? 'ready' : now < span.to ? 'match' : 'counting'
  return {
    phase, view, questions, answers, lost,
    mine: view?.phase === 'over' ? view.mine : tugRight(questions, answers),
    left: Math.max(0, Math.min(TUG_SECONDS, Math.ceil((span.to - now) / 1000))),
    count: Math.min(3, Math.max(1, Math.ceil((span.from - now) / 1000))),
    open, answer, press, quit,
  } as const
}
