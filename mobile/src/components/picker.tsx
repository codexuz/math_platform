/** A field that opens a searchable list in a sheet (region, district). */
import { useMemo, useState } from 'react'
import { FlatList, Modal, Pressable, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Check, ChevronDown, X } from 'lucide-react-native'
import { Text } from '@/components/ui/text'
import { Icon } from '@/components/ui/icon'
import { Input, InputField } from '@/components/ui/input'

export function Picker({ label, placeholder, value, items, onChange, disabled, testID }: {
  label: string
  placeholder: string
  value: string | undefined
  items: { label: string, value: string }[]
  onChange: (v: string) => void
  disabled?: boolean
  testID?: string
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const shown = useMemo(() => items.filter(i => i.label.toLowerCase().includes(q.trim().toLowerCase())), [items, q])
  const current = items.find(i => i.value === value)
  return (
    <View className="gap-2">
      <Text className="font-body-semibold text-sm text-foreground">{label}</Text>
      <Pressable
        disabled={disabled}
        onPress={() => { setQ(''); setOpen(true) }}
        accessibilityRole="button"
        accessibilityLabel={label}
        className={`min-h-12 flex-row items-center rounded-xl bg-input px-4 ${disabled ? 'opacity-50' : ''}`}
        testID={testID}
      >
        <Text className={`flex-1 text-base ${current ? 'text-foreground' : 'text-muted-foreground'}`} numberOfLines={1}>{current?.label ?? placeholder}</Text>
        <Icon as={ChevronDown} className="h-5 w-5 text-muted-foreground" />
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView className="flex-1 bg-background">
          <View className="flex-row items-center gap-3 px-5 pb-3 pt-4">
            <Text className="flex-1 font-heading text-xl text-foreground">{label}</Text>
            <Pressable onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel="Close" className="h-10 w-10 items-center justify-center rounded-full bg-muted">
              <Icon as={X} className="h-5 w-5 text-foreground" />
            </Pressable>
          </View>
          <View className="px-5 pb-2">
            <Input><InputField value={q} onChangeText={setQ} placeholder="…" autoFocus /></Input>
          </View>
          <FlatList
            data={shown}
            keyExtractor={i => i.value}
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="px-5 pb-8"
            renderItem={({ item }) => (
              <Pressable
                onPress={() => { onChange(item.value); setOpen(false) }}
                className="flex-row items-center border-b border-border py-4"
                accessibilityRole="button"
              >
                <Text className="flex-1 text-base text-foreground">{item.label}</Text>
                {item.value === value && <Icon as={Check} className="h-5 w-5 text-primary" />}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  )
}
