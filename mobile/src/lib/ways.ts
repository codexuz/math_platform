import { Platform } from 'react-native'

/**
 * On iPhones and iPads the app signs in only with Apple: no phone number, no Telegram, no Google, and
 * nothing that mentions them. Android has the bot's code, Telegram and Google.
 */
export const APPLE_ONLY = Platform.OS === 'ios'
