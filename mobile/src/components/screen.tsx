/** A scrolling screen on the app background with safe-area padding and pull-to-refresh. */
import type { ReactNode } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { SafeAreaView, type Edge } from 'react-native-safe-area-context'

export function Screen({ children, onRefresh, refreshing = false, edges = ['top'], scroll = true, className = '' }: {
  children: ReactNode
  onRefresh?: () => void
  refreshing?: boolean
  edges?: Edge[]
  scroll?: boolean
  className?: string
}) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-background">
      {scroll
        ? (
            <ScrollView
              contentContainerClassName={`px-5 pb-10 pt-4 gap-5 ${className}`}
              keyboardShouldPersistTaps="handled"
              refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7c3aed" /> : undefined}
            >
              {children}
            </ScrollView>
          )
        : <View className={`flex-1 px-5 pt-4 ${className}`}>{children}</View>}
    </SafeAreaView>
  )
}
