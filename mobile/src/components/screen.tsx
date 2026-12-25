/** A scrolling screen on the app background with safe-area padding and pull-to-refresh. `fields`: it has inputs, which stay above the keyboard. */
import type { ReactNode } from 'react'
import { RefreshControl, ScrollView } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { SafeAreaView, type Edge } from 'react-native-safe-area-context'

export function Screen({ children, onRefresh, refreshing = false, edges = ['top'], fields = false, className = '' }: {
  children: ReactNode
  onRefresh?: () => void
  refreshing?: boolean
  edges?: Edge[]
  fields?: boolean
  className?: string
}) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-background">
      {fields
        ? <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, gap: 20, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}>{children}</KeyboardAwareScrollView>
        : (
            <ScrollView
              contentContainerClassName={`px-5 pb-10 pt-4 gap-5 ${className}`}
              keyboardShouldPersistTaps="handled"
              refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7c3aed" /> : undefined}
            >
              {children}
            </ScrollView>
          )}
    </SafeAreaView>
  )
}
