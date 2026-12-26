/** Where the Telegram and Google sign-ins come back to (botalogim://auth); the sign-in screen handles it. */
import { Redirect } from 'expo-router'

export default function AuthReturn() {
  return <Redirect href="/" />
}
