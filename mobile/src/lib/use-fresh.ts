/** `useApi` for a screen others are opened from: it loads again when the learner comes back to it, or saves something on top of it. */
import { useCallback, useEffect, useRef } from 'react'
import { useFocusEffect } from 'expo-router'
import { useAuth } from './auth'
import { onProgress } from './progress'
import { useApi } from './use-api'

export function useFresh<T>(path: string, query?: Record<string, string | number | undefined>) {
  const { me } = useAuth()
  const got = useApi<T>(path, { ...query, who: me?.id })
  const { reload } = got
  const seen = useRef(false)
  useFocusEffect(useCallback(() => {
    if (seen.current) reload(true)
    seen.current = true
  }, [reload]))
  useEffect(() => onProgress(() => reload(true)), [reload])
  return got
}
