import React from 'react'
import { ScrollView, View, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useMonthlySpending } from '../../hooks/useMonthlySpending'
import { Card } from '../../components/ui/Card'
import { Pill } from '../../components/ui/Pill'
import { Donut } from '../../components/ui/Donut'
import { CategoryRow } from '../../components/ui/CategoryRow'
import { TransactionRow } from '../../components/ui/TransactionRow'
import { getCategory } from '../../lib/categories'
import { colors, font } from '../../lib/theme'

export default function SpendingScreen() {
  const { transactions, totalSpent, deltaPct, byCategory } = useMonthlySpending()
  const insets = useSafeAreaInsets()
  const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`
  const month = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })
  const segments = byCategory.map(c => ({ value: c.amount, color: getCategory(c.category).color }))
  const prevMonth = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
    .toLocaleString('en-US', { month: 'short' })
  const deltaLabel = deltaPct === 0 ? '' : `${deltaPct < 0 ? '↓' : '↑'} ${Math.abs(Math.round(deltaPct * 100))}% vs ${prevMonth}`

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 24, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: font.heading, fontSize: 27, color: colors.ink }}>Spending</Text>
        <Pill style={{ paddingHorizontal: 14, paddingVertical: 8 }}>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 14, color: colors.ink }}>{month}</Text></Pill>
      </View>

      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Donut size={188} thickness={34} segments={segments.length ? segments : [{ value: 1, color: colors.trackBg }]}>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase' }}>Spent</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: font.heading, fontSize: 32, color: colors.ink }}>{fmt(totalSpent)}</Text>
            {!!deltaLabel && <Text numberOfLines={1} style={{ fontFamily: font.bodyBold, fontSize: 12,
              color: deltaPct < 0 ? colors.primary : colors.danger, marginTop: 3 }}>{deltaLabel}</Text>}
          </View>
        </Donut>
      </Card>

      <Card style={{ gap: 14 }}>
        {byCategory.map((c) => {
          const cat = getCategory(c.category)
          return <CategoryRow key={c.category} color={cat.color} label={cat.label} amount={fmt(c.amount)} pct={c.pct} showBar />
        })}
      </Card>

      <Text style={{ fontFamily: font.heading, fontSize: 16, color: colors.ink, marginHorizontal: 4 }}>Transactions</Text>
      <Card style={{ paddingVertical: 6 }}>
        {transactions.map((t, i, arr) => {
          const cat = getCategory(t.category)
          return <TransactionRow key={t.id} tint={`${cat.color}22`} dotColor={cat.color}
            name={t.merchant_name ?? 'Transaction'} sub={`${cat.label} · ${t.date}`}
            amount={`−${fmt(t.amount)}`} last={i === arr.length - 1} />
        })}
      </Card>
    </ScrollView>
  )
}
