/** A selectable chip or card: the brand violet ring when chosen. */
import type { ReactNode } from 'react'
import { Pressable } from 'react-native'

export function Choice({ selected, onPress, children, className = '', testID }: { selected: boolean, onPress: () => void, children: ReactNode, className?: string, testID?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      className={`rounded-2xl border-2 ${selected ? 'border-primary bg-secondary' : 'border-border bg-card'} active:opacity-80 ${className}`}
      testID={testID}
    >
      {children}
    </Pressable>
  )
}
