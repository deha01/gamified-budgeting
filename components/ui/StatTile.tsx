import React from 'react'
import { Text } from 'react-native'
import { Card } from './Card'
import { colors, font } from '../../lib/theme'

export function StatTile({ value, label, color = colors.primary }:
  { value: string; label: string; color?: string }) {
  return (
    <Card style={{ flex: 1, alignItems: 'center', padding: 14 }}>
      <Text style={{ fontFamily: font.heading, fontSize: 21, color }}>{value}</Text>
      <Text style={{ fontFamily: font.bodyBold, fontSize: 11, color: colors.muted, letterSpacing: 0.4,
        textTransform: 'uppercase', marginTop: 2 }}>{label}</Text>
    </Card>
  )
}
