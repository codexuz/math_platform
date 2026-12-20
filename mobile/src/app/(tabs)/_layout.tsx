/** The four tabs, icon and label, in the brand violet. */
import { Tabs } from 'expo-router'
import { useColorScheme } from 'react-native'
import { BookOpen, ClipboardCheck, House, UserRound } from 'lucide-react-native'
import { useI18n } from '@/lib/i18n'

export default function TabsLayout() {
  const { t } = useI18n()
  const dark = useColorScheme() === 'dark'
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: dark ? '#a78bfa' : '#7c3aed',
        tabBarInactiveTintColor: dark ? '#a8a3be' : '#6b6880',
        tabBarStyle: { backgroundColor: dark ? '#1c1929' : '#ffffff', borderTopColor: dark ? '#302c42' : '#ececf1' },
        tabBarLabelStyle: { fontFamily: 'Onest_600SemiBold', fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home'), tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
      <Tabs.Screen name="lessons" options={{ title: t('tabs.lessons'), tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} /> }} />
      <Tabs.Screen name="tests" options={{ title: t('tabs.tests'), tabBarIcon: ({ color, size }) => <ClipboardCheck color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile'), tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }} />
    </Tabs>
  )
}
