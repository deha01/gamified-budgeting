import { useEffect, useRef } from 'react'
import { Stack, router, useSegments } from 'expo-router'
import { useFonts } from 'expo-font'
import { Fredoka_500Medium, Fredoka_600SemiBold } from '@expo-google-fonts/fredoka'
import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito'
import * as SplashScreen from 'expo-splash-screen'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { colors } from '../lib/theme'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const { session, loading } = useAuth()
  const segments = useSegments()
  const [fontsLoaded] = useFonts({
    Fredoka_500Medium, Fredoka_600SemiBold,
    Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold,
  })
  // Ref prevents re-running the bank check on every segment change after initial routing
  const routingDone = useRef(false)

  useEffect(() => {
    if (!fontsLoaded || loading) return
    SplashScreen.hideAsync()

    const inAuth       = segments[0] === '(auth)'
    const inOnboarding = segments[0] === '(onboarding)'

    if (!session) {
      routingDone.current = false
      if (!inAuth) router.replace('/(auth)/welcome')
      return
    }

    // Only do the bank check once per session establishment
    if (routingDone.current) return
    routingDone.current = true

    supabase
      .from('bank_items')
      .select('id')
      .limit(1)
      .then(({ data }) => {
        const hasBankItem = data && data.length > 0
        if (!hasBankItem && !inOnboarding) {
          router.replace('/(onboarding)/set-budget')
        } else if (hasBankItem && (inAuth || inOnboarding)) {
          router.replace('/(tabs)/')
        }
      })
  }, [session, loading, fontsLoaded])

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  )
}
