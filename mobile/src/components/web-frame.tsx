/** A page of the site inside the app (native: WebView). */
import { useRef } from 'react'
import { Linking } from 'react-native'
import { WebView } from 'react-native-webview'
import { API_URL } from '@/lib/api'
import { leavesApp, type WebFrameProps } from './web-frame.shared'

export { leavesApp }

export function WebFrame({ uri, onLoaded, onFailed, onLeave }: WebFrameProps) {
  const left = useRef(false)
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
      onShouldStartLoadWithRequest={(req) => {
        if (leavesApp(req.url)) {
          if (!left.current) { left.current = true; onLeave() }
          return false
        }
        if (!req.url.startsWith(API_URL) && /^https?:/.test(req.url) && req.isTopFrame !== false) {
          void Linking.openURL(req.url)
          return false
        }
        return true
      }}
    />
  )
}
