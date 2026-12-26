/**
 * The app shell: Onest, the Bötaloğim theme (gluestack + NativeWind, the website's tokens), the
 * language and the sign-in. Screens are guarded: first opened → the welcome pages;
 * signed out → login; a new account → onboarding;
 * signed in → the tabs and the pages around them.
 */
import '@/global.css'
import { useEffect } from 'react'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useColorScheme } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import {
  useFonts,
  Onest_400Regular,
  Onest_500Medium,
  Onest_600SemiBold,
  Onest_700Bold,
  Onest_800ExtraBold,
} from '@expo-google-fonts/onest'
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider'
import { PopupProvider } from '@/components/popup'
import { I18nProvider } from '@/lib/i18n'
import { AuthProvider, useAuth } from '@/lib/auth'

SplashScreen.preventAutoHideAsync().catch(() => {})

function Navigator() {
  const { status } = useAuth()
  const scheme = useColorScheme()
  useEffect(() => {
    if (status !== 'loading') SplashScreen.hideAsync().catch(() => {})
  }, [status])
  if (status === 'loading') return null
  const signedIn = status === 'signedIn'
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: scheme === 'dark' ? '#120f1e' : '#ffffff' } }}>
        <Stack.Protected guard={status === 'new'}>
          <Stack.Screen name="welcome" />
        </Stack.Protected>
        <Stack.Protected guard={status === 'signedOut'}>
          <Stack.Screen name="login" />
        </Stack.Protected>
        <Stack.Protected guard={status === 'onboarding'}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="play/[id]" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="games/[game]" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="games/tug" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="courses" />
          <Stack.Screen name="lesson/[id]/index" />
          <Stack.Screen name="lesson/[id]/vocabulary" />
          <Stack.Screen name="lesson/[id]/exercises" />
          <Stack.Screen name="exercise/[id]" />
          <Stack.Screen name="lesson/[id]/theory" />
          <Stack.Screen name="questions/[id]" />
          <Stack.Screen name="test/[id]" />
          <Stack.Screen name="results/[id]" />
          <Stack.Screen name="mocks/[id]" />
          <Stack.Screen name="mocks/run/[id]" />
          <Stack.Screen name="mocks/result/[id]" />
          <Stack.Screen name="tutor" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="delete-account" options={{ presentation: 'modal' }} />
          {/* Where the Telegram and Google sign-in links land; it only forwards to the tabs. */}
          <Stack.Screen name="auth" />
        </Stack.Protected>
      </Stack>
    </>
  )
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Onest_400Regular, Onest_500Medium, Onest_600SemiBold, Onest_700Bold, Onest_800ExtraBold })
  if (!fontsLoaded) return null
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <GluestackUIProvider mode="system">
          <I18nProvider>
            <AuthProvider>
              <PopupProvider><Navigator /></PopupProvider>
            </AuthProvider>
          </I18nProvider>
        </GluestackUIProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  )
}
