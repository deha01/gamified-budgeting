import React from 'react'
import { View, Text } from 'react-native'
import { ProgressBar } from './ProgressBar'
import { colors, font } from '../../lib/theme'

export function CategoryRow({ color, label, amount, pct, showBar }:
  { color: string; label: string; amount: string; pct?: number; showBar?: boolean }) {
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: showBar ? 6 : 0 }}>
        <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: color, marginRight: 8 }} />
        <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: colors.ink }}>{label}</Text>
        <Text style={{ marginLeft: 'auto', fontFamily: font.bodyXBold, fontSize: 14, color: colors.ink }}>{amount}</Text>
        {pct != null && (
          <Text style={{ marginLeft: 8, width: 44, textAlign: 'right', fontFamily: font.bodyBold,
            fontSize: 13, color: colors.muted }} numberOfLines={1}>{Math.round(pct * 100)}%</Text>
        )}
      </View>
      {showBar && pct != null && <ProgressBar pct={pct} height={8} track="#EEF3EF" fill={color} />}
    </View>
  )
}
