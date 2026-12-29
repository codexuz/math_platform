/** A line that opens to show the text under it. */
import { useState, type ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { ChevronDown, ChevronUp } from 'lucide-react-native'
import { Text } from '@/components/ui/text'
import { useInk } from '@/lib/ink'

export function Fold({ label, labelOpen = label, open: first = false, onToggle, children, testID }: { label: string, labelOpen?: string, /** Whether it starts open. */ open?: boolean, onToggle?: (open: boolean) => void, children: ReactNode, testID?: string }) {
  const ink = useInk()
  const [open, setOpen] = useState(first)
  const Icon = open ? ChevronUp : ChevronDown
  return (
    <View className="gap-1">
      <Pressable onPress={() => { setOpen(!open); onToggle?.(!open) }} accessibilityRole="button" accessibilityState={{ expanded: open }} testID={testID} className="min-h-12 flex-row items-center gap-1.5 self-start pr-3 active:opacity-60">
        <Text className="font-body-bold text-base text-secondary-foreground">{open ? labelOpen : label}</Text>
        <Icon size={20} color={ink.primary} />
      </Pressable>
      {open && children}
    </View>
  )
}
