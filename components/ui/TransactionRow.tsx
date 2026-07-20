import React from 'react'
import { View, Text } from 'react-native'
import { colors, font } from '../../lib/theme'

export function TransactionRow({ tint, dotColor, dotShape = 'square', name, sub, amount, positive, last }:
  { tint: string; dotColor: string; dotShape?: 'square' | 'circle'; name: string; sub: string;
    amount: string; positive?: boolean; last?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13,
      borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.line }}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 14, height: 14, borderRadius: dotShape === 'circle' ? 7 : 4, backgroundColor: dotColor }} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: colors.ink }}>{name}</Text>
        <Text style={{ fontFamily: font.body, fontSize: 12, color: colors.muted }}>{sub}</Text>
      </View>
      <Text style={{ fontFamily: font.bodyXBold, fontSize: 14, color: positive ? colors.primary : colors.ink }}>{amount}</Text>
    </View>
  )
}
