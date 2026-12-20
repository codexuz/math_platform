/** Profile: who is signed in, the language, the website, signing out and deleting the account. */
import { Linking, Pressable, View } from 'react-native'
import { router } from 'expo-router'
import Constants from 'expo-constants'
import { ChevronRight, ExternalLink, LogOut, Phone, Send, Trash2 } from 'lucide-react-native'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallbackText } from '@/components/ui/avatar'
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button'
import { Screen } from '@/components/screen'
import { LanguageSwitch } from '@/components/language-switch'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { API_URL } from '@/lib/api'

export default function Profile() {
  const { t } = useI18n()
  const { me, signOut, refreshMe } = useAuth()
  return (
    <Screen onRefresh={() => { void refreshMe() }}>
      <View className="items-center gap-3 pt-2">
        <Avatar className="h-24 w-24 bg-primary">
          <AvatarFallbackText className="font-heading text-3xl text-white">{me?.name}</AvatarFallbackText>
        </Avatar>
        <View className="items-center">
          <Heading size="xl">{me?.name}</Heading>
          <Text className="text-sm text-muted-foreground">{me ? t(`exams.${me.exam}.name`) : ''}{me?.grade ? ` · ${t('onb.gradeN', { n: me.grade })}` : ''}</Text>
        </View>
      </View>

      <Card className="p-2">
        <Row icon={<Phone size={18} color="#7c3aed" />} label={t('profile.phone')} value={me?.phone ? formatPhone(me.phone) : t('set.noPhone')} />
        <Row icon={<Send size={18} color="#7c3aed" />} label={t('profile.telegram')} value={me?.telegram ? (me.telegram.username ? `@${me.telegram.username}` : t('set.telegramLinked', { name: '' }).replace(/[:\s]+$/, '')) : t('set.telegramNotLinked')} border />
        <View className="flex-row items-center justify-between border-t border-border p-3">
          <Text className="font-body-semibold text-sm text-foreground">{t('profile.language')}</Text>
          <LanguageSwitch save />
        </View>
        <Pressable onPress={() => Linking.openURL(`${API_URL}/app/settings`)} className="flex-row items-center gap-3 border-t border-border p-3" accessibilityRole="link">
          <ExternalLink size={18} color="#7c3aed" />
          <Text className="flex-1 font-body-semibold text-sm text-foreground">{t('profile.website')}</Text>
          <ChevronRight size={18} color="#6b6880" />
        </Pressable>
      </Card>

      <Button variant="outline" size="lg" onPress={() => { void signOut() }} testID="logout">
        <ButtonIcon as={LogOut} />
        <ButtonText>{t('profile.logout')}</ButtonText>
      </Button>

      <Card className="gap-3 border-destructive/30 p-5">
        <Text className="font-body-bold text-base text-foreground">{t('del.title')}</Text>
        <Text className="text-sm text-muted-foreground">{t('profile.deleteHint')}</Text>
        <Button variant="destructive" size="sm" className="self-start" onPress={() => router.push('/delete-account')} testID="delete-account">
          <ButtonIcon as={Trash2} />
          <ButtonText>{t('del.button')}</ButtonText>
        </Button>
      </Card>

      <Text className="text-center text-xs text-muted-foreground">{t('profile.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
    </Screen>
  )
}

/** +998901234567 → +998 90 123 45 67 */
const formatPhone = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4')

function Row({ icon, label, value, border }: { icon: React.ReactNode, label: string, value: string, border?: boolean }) {
  return (
    <View className={`flex-row items-center gap-3 p-3 ${border ? 'border-t border-border' : ''}`}>
      {icon}
      <Text className="flex-1 font-body-semibold text-sm text-foreground">{label}</Text>
      <Text className="text-sm text-muted-foreground" numberOfLines={1}>{value}</Text>
    </View>
  )
}
