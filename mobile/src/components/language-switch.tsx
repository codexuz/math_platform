/** UZ / RU / EN, as on the website; a signed-in account keeps the choice. */
import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { LOCALES, useI18n } from '@/lib/i18n'
import { api } from '@/lib/api'

export function LanguageSwitch({ save = false }: { save?: boolean }) {
  const { locale, setLocale } = useI18n()
  return (
    <View className="flex-row rounded-xl bg-muted p-1" accessibilityRole="radiogroup">
      {LOCALES.map(l => (
        <Pressable
          key={l.code}
          accessibilityRole="radio"
          accessibilityState={{ selected: locale === l.code }}
          accessibilityLabel={l.label}
          onPress={() => {
            setLocale(l.code)
            if (save) void api('/api/me', { method: 'PATCH', body: { locale: l.code } }).catch(() => {})
          }}
          className={`rounded-lg px-3 py-1.5 ${locale === l.code ? 'bg-card' : ''}`}
        >
          <Text className={`font-body-bold text-xs ${locale === l.code ? 'text-primary' : 'text-muted-foreground'}`}>{l.code.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  )
}
