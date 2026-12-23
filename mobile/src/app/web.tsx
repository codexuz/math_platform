/**
 * A page of the site inside the app, signed in: a lecture, the question player, a test, results.
 * When the page leads somewhere the app has a screen for, that screen takes over.
 * The app swaps its token for a one-time code, and the site turns the code into a session cookie.
 */
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { X } from 'lucide-react-native'
import { WebFrame } from '@/components/web-frame'
import { Failed } from '@/components/state'
import { api, API_URL, ApiError } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { goHome, goTo, ownScreen } from '@/lib/open-web'
import { progressed } from '@/lib/progress'

export default function Web() {
  const { t } = useI18n()
  const { to } = useLocalSearchParams<{ to: string }>()
  const [uri, setUri] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    api<{ code: string }>('/api/app/web-code', { method: 'POST' })
      .then(({ code }) => {
        if (!live) return
        const path = typeof to === 'string' && to.startsWith('/') && !to.startsWith('//') ? to : '/app'
        setUri(`${API_URL}/api/app/web?code=${encodeURIComponent(code)}&to=${encodeURIComponent(path)}`)
      })
      .catch((e) => { if (live) { setError(e instanceof ApiError ? e.code : 'generic'); setLoading(false) } })
    return () => { live = false }
  }, [to, attempt])

  const close = useCallback(() => { if (router.canGoBack()) router.back(); else router.replace('/') }, [])

  const visit = useCallback((url: string) => {
    const to = ownScreen(url)
    if (!to) return false
    progressed()
    if (to === 'close') close()
    else if (to === 'home') goHome()
    else goTo(to)
    return true
  }, [close])

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-3 py-1">
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={t('web.close')} testID="web-close" className="h-10 w-10 items-center justify-center rounded-full bg-muted">
          <X size={20} color="#6b6880" />
        </Pressable>
        {loading && !error && <ActivityIndicator color="#7c3aed" />}
      </View>
      {error
        ? <Failed code={error} onRetry={() => { setError(null); setLoading(true); setAttempt(n => n + 1) }} />
        : uri && (
            <WebFrame
              key={uri}
              uri={uri}
              onLoaded={() => setLoading(false)}
              onFailed={() => { setLoading(false); setError('generic') }}
              onVisit={visit}
            />
          )}
    </SafeAreaView>
  )
}
