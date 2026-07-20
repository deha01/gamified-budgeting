import React, { useEffect, useRef } from 'react'
import { View, Text, Animated, Easing } from 'react-native'
import { getMomoAsset } from '../../lib/momo'
import { colors, font, radius } from '../../lib/theme'
import type { CharacterState } from '../../lib/database.types'

export function MascotScene({ state }: { state: CharacterState | null }) {
  const mood = state?.mood ?? 'good'
  const message = state?.last_message
  const float = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [float])

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -9] })

  return (
    <View style={{ borderRadius: radius.scene, padding: 18, paddingBottom: 24, overflow: 'hidden',
      backgroundColor: colors.scene2 }}>
      <View style={{ position: 'absolute', top: -30, right: -30, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.28)' }} />
      <View style={{ position: 'absolute', top: 46, left: -26, width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.18)' }} />
      {message ? (
        <View style={{ alignSelf: 'flex-start', maxWidth: 215, backgroundColor: colors.surface,
          borderRadius: 16, borderBottomLeftRadius: 5, paddingVertical: 9, paddingHorizontal: 13 }}>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: colors.ink }}>{message}</Text>
        </View>
      ) : null}
      <View style={{ height: 240, marginTop: 4, alignItems: 'center', justifyContent: 'flex-end' }}>
        <Animated.Image source={getMomoAsset(mood)} style={{ height: 228, width: 228, resizeMode: 'contain', marginBottom: 8, transform: [{ translateY }] }} />
      </View>
    </View>
  )
}
