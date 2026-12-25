/** Nickname and animal: the same fields at the start and for changes. */
import { Pressable, View } from 'react-native'
import { AVATARS } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { Input, InputField } from '@/components/ui/input'
import { useI18n } from '@/lib/i18n'

export interface ProfileFields { name: string, avatar: string }

export function ProfileForm({ value, onChange }: { value: ProfileFields, onChange: (v: ProfileFields) => void }) {
  const { t } = useI18n()
  return (
    <View className="gap-5">
      <View className="gap-2">
        <Text className="font-body-bold text-base text-foreground">{t('profile.animal')}</Text>
        <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
          {AVATARS.map(a => (
            <Pressable key={a} onPress={() => onChange({ ...value, avatar: a })} accessibilityRole="radio" accessibilityState={{ selected: value.avatar === a }} accessibilityLabel={a} testID={`avatar-${a}`} className={`h-14 w-14 items-center justify-center rounded-2xl border-2 active:opacity-70 ${value.avatar === a ? 'border-primary bg-secondary' : 'border-border bg-card'}`}>
              <Text style={{ fontSize: 30, lineHeight: 40 }}>{a}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View className="gap-2">
        <Text className="font-body-bold text-base text-foreground">{t('profile.nick')}</Text>
        <Input><InputField value={value.name} onChangeText={name => onChange({ ...value, name })} placeholder={t('profile.nickPh')} maxLength={20} autoComplete="off" autoCorrect={false} testID="nick" accessibilityLabel={t('profile.nick')} /></Input>
        <Text className="text-sm text-muted-foreground">{t('profile.nickHint')}</Text>
      </View>
    </View>
  )
}
