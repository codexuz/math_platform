/** Opening what news, ads and stories lead to: a screen of the app when it has one, else the page in the browser. */
import { router, type Href } from 'expo-router'
import { openBrowserAsync } from 'expo-web-browser'
import { appScreen } from '@site/shared/utils/links'
import { api, API_URL } from './api'

/** `click`: the address that counts the tap and sends a browser on. */
export function openLink(url: string, click: string) {
  const screen = appScreen(url)
  if (!screen) return void openBrowserAsync(`${API_URL}${click}`)
  api(click, { query: { count: 1 } }).catch(() => {})
  router.navigate(screen as Href)
}
