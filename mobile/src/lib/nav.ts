/** Moving between screens that may already be open further down. */
import { router, type Href } from 'expo-router'

/** Goes to a screen that may be open further down: back to it, without piling up a second one. */
export const goTo = (to: Href) => router.dismissTo(to)
export const goHome = () => { if (router.canDismiss()) router.dismissAll(); else router.replace('/') }
export const goBack = (to: Href) => { if (router.canGoBack()) router.back(); else router.replace(to) }
