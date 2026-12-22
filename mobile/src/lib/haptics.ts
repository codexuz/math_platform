/** Touch feedback: one per action, always next to something visible. */
import { Platform } from 'react-native'
import * as Haptics from 'expo-haptics'

const on = Platform.OS !== 'web'
export const tick = () => { if (on) void Haptics.selectionAsync() }
export const thud = () => { if (on) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) }
export const cheer = () => { if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) }
export const oops = () => { if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error) }
