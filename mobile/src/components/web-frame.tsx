/** A page of the site inside the app (native: WebView). */
import { useRef } from 'react'
import { Linking } from 'react-native'
import { WebView } from 'react-native-webview'
import { API_URL } from '@/lib/api'
import type { WebFrameProps } from './web-frame.shared'

export function WebFrame({ uri, onLoaded, onFailed, onVisit }: WebFrameProps) {
  // The app takes over once; the page may still report a last address or two as it closes.
  const left = useRef(false)
  const leaves = (url: string) => left.current || (left.current = onVisit(url))
  return (
    <WebView
      source={{ uri }}
      style={{ flex: 1, backgroundColor: 'transparent' }}
      sharedCookiesEnabled
      allowsBackForwardNavigationGestures
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      allowsFullscreenVideo
      setSupportMultipleWindows={false}
      onLoadEnd={onLoaded}
      onError={onFailed}
      onHttpError={e => { if (e.nativeEvent.statusCode >= 500) onFailed() }}
      // Links inside the site change the address without a load, which only this one hears about.
      onNavigationStateChange={(s) => { leaves(s.url) }}
      onShouldStartLoadWithRequest={(req) => {
        if (req.isTopFrame !== false && leaves(req.url)) return false
        if (!req.url.startsWith(API_URL) && /^https?:/.test(req.url) && req.isTopFrame !== false) {
          void Linking.openURL(req.url)
          return false
        }
        return true
      }}
    />
  )
}
