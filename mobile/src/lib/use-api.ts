/** Loads a server value for a screen, with loading, error and pull-to-refresh. */
import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from './api'

export function useApi<T>(path: string | null, query?: Record<string, string | number | undefined>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [round, setRound] = useState(0)
  const key = JSON.stringify(query ?? {})

  useEffect(() => {
    if (!path) return
    let live = true
    api<T>(path, { query: JSON.parse(key) })
      // The same answer keeps the same object: a screen that comes back into view is not drawn again for nothing.
      .then((value) => { if (live) { setData(old => JSON.stringify(old) === JSON.stringify(value) ? old : value); setError(null) } })
      .catch((e) => { if (live) setError(e instanceof ApiError ? e.code : 'failed') })
      .finally(() => { if (live) { setLoading(false); setRefreshing(false) } })
    return () => { live = false }
  }, [path, key, round])

  /** Loads again; `quiet` skips the pull-to-refresh spinner (e.g. when a screen comes back into view). */
  const reload = useCallback((quiet = false) => { if (!quiet) setRefreshing(true); setRound(n => n + 1) }, [])
  return { data, error, loading, refreshing, reload }
}
