import { useEffect } from 'react'
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { create, open } from 'react-native-plaid-link-sdk'
import { Button } from '../../components/ui/Button'
import { usePlaidLink } from '../../hooks/usePlaidLink'
import { colors, font } from '../../lib/theme'

export default function ConnectBank() {
  const { linkToken, loading, fetchLinkToken, onSuccess, onExit } = usePlaidLink()

  useEffect(() => { fetchLinkToken() }, [])

  useEffect(() => {
    if (linkToken) create({ token: linkToken })
  }, [linkToken])

  function handleOpen() {
    open({
      onSuccess: async (success) => {
        await onSuccess(success)
        router.push('/(onboarding)/meet-momo')
      },
      onExit,
    })
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connect your bank</Text>
      <Text style={styles.subtitle}>Momo needs to see your transactions to keep you on track.</Text>
      {loading && <ActivityIndicator color={colors.primary} />}
      {linkToken && (
        <Button label="Connect Bank" onPress={handleOpen} style={styles.btn} />
      )}
      {!loading && !linkToken && (
        <Button label="Retry" onPress={fetchLinkToken} variant="outline" />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: 'center', gap: 16 },
  title:    { fontFamily: font.heading, fontSize: 32, color: colors.ink },
  subtitle: { fontSize: 15, color: colors.inkSoft },
  btn:      { marginTop: 8 },
})
