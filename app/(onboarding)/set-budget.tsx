import { useState, useRef } from 'react'
import { View, Text, StyleSheet, PanResponder, LayoutChangeEvent } from 'react-native'
import { router } from 'expo-router'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'
import { colors, font } from '../../lib/theme'

const MIN = 200
const MAX = 5000
const DEFAULT = 1200

export default function SetBudget() {
  const [budget, setBudget]   = useState(DEFAULT)
  const [loading, setLoading] = useState(false)
  const [trackW, setTrackW]   = useState(1)

  const trackWidthR = useRef(1)
  const startXRef   = useRef(0)

  const percent = (budget - MIN) / (MAX - MIN)
  const weekly  = Math.round(budget / 4.33)

  function onTrackLayout(e: LayoutChangeEvent) {
    const w = e.nativeEvent.layout.width
    trackWidthR.current = w
    setTrackW(w)
  }

  function budgetFromX(x: number) {
    const ratio = Math.max(0, Math.min(1, x / trackWidthR.current))
    setBudget(Math.round(MIN + ratio * (MAX - MIN)))
  }

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder:  () => true,
      onPanResponderGrant: (evt) => {
        startXRef.current = evt.nativeEvent.locationX
        budgetFromX(evt.nativeEvent.locationX)
      },
      onPanResponderMove: (_evt, gs) => {
        budgetFromX(startXRef.current + gs.dx)
      },
    })
  ).current

  async function handleContinue() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('profiles').update({ monthly_budget: budget }).eq('id', user!.id)
    setLoading(false)
    router.push('/(onboarding)/connect-bank')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set your budget.</Text>
      <Text style={styles.subtitle}>
        How much do you want to spend this month? Momo will keep you on track.
      </Text>

      <Text style={styles.amount}>${budget.toLocaleString()}</Text>
      <Text style={styles.weekly}>THAT'S ROUGHLY ${weekly.toLocaleString()} A WEEK.</Text>

      <View
        style={styles.sliderContainer}
        onLayout={onTrackLayout}
        {...panResponder.panHandlers}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent * 100}%` as any }]} />
        </View>
        <View style={[styles.thumb, { left: percent * trackW - 12 }]} />
      </View>

      <Button label="Continue" onPress={handleContinue} disabled={loading} style={styles.btn} />
    </View>
  )
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: 'center', gap: 20 },
  title:           { fontFamily: font.heading, fontSize: 36, color: colors.ink },
  subtitle:        { fontSize: 15, color: colors.inkSoft, lineHeight: 22 },
  amount:          { fontFamily: font.heading, fontSize: 64, color: colors.primary, textAlign: 'center' },
  weekly:          { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, color: colors.muted, textAlign: 'center' },
  sliderContainer: { height: 40, justifyContent: 'center', marginVertical: 8 },
  track:           { height: 6, backgroundColor: colors.trackBg, borderRadius: 3, overflow: 'hidden' },
  fill:            { height: 6, backgroundColor: colors.primary, borderRadius: 3 },
  thumb:           { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primary, top: 8 },
  btn:             { marginTop: 8 },
})
