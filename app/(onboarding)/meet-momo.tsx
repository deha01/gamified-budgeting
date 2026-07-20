import { useEffect, useState } from 'react'
import { View, Text, Image, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'
import { momoAssets } from '../../lib/momo'
import { colors, font, shadow, radius } from '../../lib/theme'

export default function MeetMomo() {
  const [message, setMessage] = useState("I've been waiting for you!! Let's DO this together 🔥")

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return
      supabase.functions.invoke('character-message', {
        body: { user_id: session.user.id, force: true },
        headers: { Authorization: `Bearer ${session.access_token}` },
      }).then(({ data }) => {
        if (data?.message) setMessage(data.message)
      })
    })
  }, [])

  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>"{message}"</Text>
      </View>
      <Image source={momoAssets['day1']} style={styles.momo} />
      <Text style={styles.name}>Meet Momo</Text>
      <Text style={styles.subtitle}>Your spending companion. She's rooting for you.</Text>
      <Button label="Let's Go!" onPress={() => router.replace('/(tabs)/')} style={styles.btn} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16 },
  bubble:    { backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, width: '100%', ...shadow.card },
  bubbleText:{ fontSize: 15, color: colors.inkSoft, fontStyle: 'italic', textAlign: 'center' },
  momo:      { width: 200, height: 200, resizeMode: 'contain' },
  name:      { fontFamily: font.heading, fontSize: 36, color: colors.ink },
  subtitle:  { fontSize: 15, color: colors.inkSoft, textAlign: 'center' },
  btn:       { width: '100%', marginTop: 8 },
})
