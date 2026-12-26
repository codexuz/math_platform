import { Platform } from 'react-native'

/**
 * On iPhones the app signs in only with a phone number and a password: no Telegram, no Google, and
 * nothing that mentions them. Android has the bot's code, Telegram and Google.
 */
export const PASSWORD_LOGIN = Platform.OS === 'ios'
