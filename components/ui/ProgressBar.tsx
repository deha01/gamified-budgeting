import React from 'react'
import { View } from 'react-native'
import { colors, radius } from '../../lib/theme'

export function ProgressBar({ pct, height = 13, track = colors.trackBg, fill = colors.cat.green }:
  { pct: number; height?: number; track?: string; fill?: string }) {
  const clamped = Math.max(0, Math.min(1, pct))
  return (
    <View style={{ height, borderRadius: radius.pill, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${clamped * 100}%`, height: '100%', borderRadius: radius.pill, backgroundColor: fill }} />
    </View>
  )
}
