/** An Uzbek phone number: the flag and +998 stand still, the digits group as they are typed. */
import { Text } from '@/components/ui/text'
import { Input, InputField } from '@/components/ui/input'
import { Flag } from '@/components/flag'
import { useI18n } from '@/lib/i18n'
import { groupPhone } from '@site/shared/utils/phone'

export function PhoneField({ value, onChange, onEnter, invalid, account }: { value: string, onChange: (v: string) => void, onEnter?: () => void, invalid?: boolean, /** The number goes with a password. */ account?: boolean }) {
  const { t } = useI18n()
  return (
    <>
      <Text className="font-body-semibold text-sm text-foreground">{t('auth.phone')}</Text>
      <Input isInvalid={invalid}>
        <Flag code="uz" />
        <Text className="font-body-medium text-base text-muted-foreground">+998</Text>
        <InputField
          value={value}
          onChangeText={v => onChange(groupPhone(v))}
          placeholder="90 123 45 67"
          className="min-w-0"
          keyboardType="phone-pad"
          autoComplete={account ? 'username' : 'tel'}
          textContentType={account ? 'username' : 'telephoneNumber'}
          returnKeyType="next"
          onSubmitEditing={onEnter}
          accessibilityLabel={t('auth.phone')}
          testID="otp-phone"
        />
      </Input>
    </>
  )
}
