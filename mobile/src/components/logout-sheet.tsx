/** Asks once before signing out. */
import { useState } from 'react'
import { LogOut } from 'lucide-react-native'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Sheet } from '@/components/sheet'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

export function LogoutSheet({ open, onClose }: { open: boolean, onClose: () => void }) {
  const { t } = useI18n()
  const { signOut } = useAuth()
  const [busy, setBusy] = useState(false)
  return (
    <Sheet open={open} onClose={onClose}>
      <Heading size="xl">{t('profile.logoutTitle')}</Heading>
      <Text className="text-base text-muted-foreground">{t('profile.logoutSub')}</Text>
      <Button size="lg" onPress={() => { setBusy(true); void signOut() }} isDisabled={busy} testID="logout-go">{busy ? <ButtonSpinner color="white" /> : <ButtonIcon as={LogOut} />}<ButtonText>{t('profile.logout')}</ButtonText></Button>
      <Button size="lg" variant="ghost" onPress={onClose}><ButtonText>{t('profile.cancel')}</ButtonText></Button>
    </Sheet>
  )
}
