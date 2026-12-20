/** Opens a page of the site (the lesson player, a test) inside the app, signed in. */
import { router } from 'expo-router'

export const openWeb = (to: string) => router.push({ pathname: '/web', params: { to } })
