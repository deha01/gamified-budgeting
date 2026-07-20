import { useState } from 'react'
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native'
import { router } from 'expo-router'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'
import { colors, font } from '../../lib/theme'

export default function SignIn() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSignIn() {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) Alert.alert('Error', error.message)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>
      <View style={styles.form}>
        <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor={colors.muted} />
        <Button label="Sign In" onPress={handleSignIn} disabled={loading} />
        <Button label="Create account" variant="outline" onPress={() => router.replace('/(auth)/sign-up')} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: 'center' },
  title:  { fontFamily: font.heading, fontSize: 36, color: colors.ink, marginBottom: 32 },
  form:   { gap: 12 },
  input:  { backgroundColor: colors.surface, borderRadius: 16, borderBottomWidth: 1.5, borderColor: colors.line, padding: 14, fontSize: 15, color: colors.ink },
})
