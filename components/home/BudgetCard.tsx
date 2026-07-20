import React from 'react'
import { View, Text } from 'react-native'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'
import { colors, font } from '../../lib/theme'

export function BudgetCard({ totalSpent, monthlyBudget }: { totalSpent: number; monthlyBudget: number }) {
  const left = Math.max(0, monthlyBudget - totalSpent)
  const pct = monthlyBudget > 0 ? totalSpent / monthlyBudget : 0
  const monthName = new Date().toLocaleString('en-US', { month: 'long' })
  const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11 }}>
        <View>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: colors.muted, letterSpacing: 0.4, textTransform: 'uppercase' }}>Monthly budget</Text>
          <Text style={{ fontFamily: font.heading, fontSize: 18, color: colors.ink }}>{monthName} spending</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontFamily: font.heading, fontSize: 18, color: colors.primary }}>{fmt(totalSpent)}</Text>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: colors.muted }}>of {fmt(monthlyBudget)} budget</Text>
        </View>
      </View>
      <ProgressBar pct={pct} fill={colors.primary} />
      <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: colors.inkSoft, marginTop: 9 }}>
        {fmt(left)} left to spend — stay under to keep Momo happy!
      </Text>
    </Card>
  )
}
