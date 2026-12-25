/**
 * The part of a screen that ends where the keyboard begins. Every screen and sheet with a field uses this
 * and never React Native's own KeyboardAvoidingView: on Android that one adds its space on top of what
 * the system already gave, late and in one step. `KeyboardProvider` (app/_layout.tsx) has to be around it.
 */
import type { ReactNode } from 'react'
import { KeyboardAvoidingView } from 'react-native-keyboard-controller'

export function KeyboardView({ children, end }: { children: ReactNode, /** Content sits at the bottom, as a sheet does. */ end?: boolean }) {
  // Around a sheet's panel, taps go through to what is behind it.
  return <KeyboardAvoidingView behavior="padding" pointerEvents={end ? 'box-none' : 'auto'} style={{ flex: 1, justifyContent: end ? 'flex-end' : 'flex-start' }}>{children}</KeyboardAvoidingView>
}
