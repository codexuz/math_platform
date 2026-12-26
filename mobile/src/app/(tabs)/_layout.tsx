/** The five tabs, icon and label, in the brand violet. */
import { Tabs } from 'expo-router'
import { useColorScheme } from 'react-native'
import { ClipboardList, Route, Target, Trophy, UserRound } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useI18n } from '@/lib/i18n'

export default function TabsLayout() {
  const { t } = useI18n()
  const { bottom } = useSafeAreaInsets()
  const dark = useColorScheme() === 'dark'
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: dark ? '#a78bfa' : '#7c3aed',
        tabBarInactiveTintColor: dark ? '#a8a3be' : '#6b6880',
        tabBarStyle: { backgroundColor: dark ? '#1c1929' : '#ffffff', borderTopColor: dark ? '#302c42' : '#ececf1', height: 64 + bottom, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: 'Onest_600SemiBold', fontSize: 12, lineHeight: 18 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.map'), tabBarIcon: ({ color, size }) => <Route color={color} size={size} /> }} />
      <Tabs.Screen name="tests" options={{ title: t('tabs.tests'), tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} /> }} />
      <Tabs.Screen name="ranking" options={{ title: t('tabs.ranking'), tabBarIcon: ({ color, size }) => <Trophy color={color} size={size} /> }} />
      <Tabs.Screen name="missions" options={{ title: t('tabs.missions'), tabBarIcon: ({ color, size }) => <Target color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile'), tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }} />
    </Tabs>
  )
}
