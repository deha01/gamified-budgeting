import { View, Text, StyleSheet, Image } from 'react-native'
import { router } from 'expo-router'
import { Button } from '../../components/ui/Button'
import { colors, font } from '../../lib/theme'

export default function Welcome() {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Image source={require('../../assets/momo/good.png')} style={styles.momo} />
        <Text style={styles.title}>Momo</Text>
        <Text style={styles.subtitle}>Your spending, but make it emotional.</Text>
      </View>
      <View style={styles.actions}>
        <Button label="Get Started" onPress={() => router.push('/(auth)/sign-up')} style={styles.btn} />
        <Button label="I have an account" variant="outline" onPress={() => router.push('/(auth)/sign-in')} style={styles.btn} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24 },
  hero:    { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  momo:    { width: 200, height: 200, resizeMode: 'contain' },
  title:   { fontFamily: font.heading, fontSize: 48, color: colors.primary },
  subtitle:{ fontSize: 16, color: colors.inkSoft, textAlign: 'center' },
  actions: { paddingBottom: 48, gap: 12 },
  btn:     { width: '100%' },
})
