/** The app's sign-in token: the Keychain / Keystore on phones, localStorage in the web preview. */
import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'

const web = Platform.OS === 'web'

export async function readSecret(key: string): Promise<string | null> {
  if (web) return globalThis.localStorage?.getItem(key) ?? null
  return SecureStore.getItemAsync(key)
}

export async function writeSecret(key: string, value: string | null) {
  if (web) {
    if (value === null) globalThis.localStorage?.removeItem(key)
    else globalThis.localStorage?.setItem(key, value)
    return
  }
  if (value === null) await SecureStore.deleteItemAsync(key)
  else await SecureStore.setItemAsync(key, value)
}
