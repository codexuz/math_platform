/** A password with a button that shows it: nobody has to type it twice. */
import { useState } from 'react'
import { View } from 'react-native'
import { Eye, EyeOff } from 'lucide-react-native'
import { Text } from '@/components/ui/text'
import { Input, InputField, InputSlot } from '@/components/ui/input'
import { Icon } from '@/components/ui/icon'
import { useI18n } from '@/lib/i18n'
import { PASSWORD_MAX } from '@site/shared/utils/password'

interface Props { label: string, hint?: string, value: string, onChange: (v: string) => void, onEnter?: () => void, invalid?: boolean, fresh?: boolean, id: string }

/** `fresh`: a password being made, not one already used. */
export function PasswordField({ label, hint, value, onChange, onEnter, invalid, fresh, id }: Props) {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)
  return (
    <View className="gap-2">
      <Text className="font-body-semibold text-sm text-foreground">{label}</Text>
      <Input isInvalid={invalid} className="pr-1">
        <InputField
          value={value}
          onChangeText={onChange}
          secureTextEntry={!shown}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={fresh ? 'new-password' : 'current-password'}
          textContentType={fresh ? 'newPassword' : 'password'}
          maxLength={PASSWORD_MAX}
          returnKeyType="go"
          onSubmitEditing={onEnter}
          accessibilityLabel={label}
          className="min-w-0"
          testID={id}
        />
        <InputSlot onPress={() => setShown(s => !s)} accessibilityRole="button" accessibilityLabel={t(shown ? 'pw.hide' : 'pw.show')} className="h-11 w-11" testID={`${id}-show`}>
          <Icon as={shown ? EyeOff : Eye} className="h-5 w-5 text-muted-foreground" />
        </InputSlot>
      </Input>
      {hint && <Text className="text-sm text-muted-foreground">{hint}</Text>}
    </View>
  )
}
