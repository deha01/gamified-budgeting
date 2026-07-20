import React, { useCallback, useState } from 'react'
import { ScrollView, View, Text, RefreshControl } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useCharacterState } from '../../hooks/useCharacterState'
import { useTransactions } from '../../hooks/useTransactions'
import { useProfile } from '../../hooks/useProfile'
import { MascotScene } from '../../components/home/MascotScene'
import { BudgetCard } from '../../components/home/BudgetCard'
import { Card } from '../../components/ui/Card'
import { Pill } from '../../components/ui/Pill'
import { Donut } from '../../components/ui/Donut'
import { CategoryRow } from '../../components/ui/CategoryRow'
import { TransactionRow } from '../../components/ui/TransactionRow'
import { getCategory } from '../../lib/categories'
import { levelFromXp } from '../../lib/progression'
import { supabase } from '../../lib/supabase'
import { colors, font } from '../../lib/theme'

export default function HomeScreen() {
  const { state, refetch: refetchState } = useCharacterState()
  const { recent, totalSpent, topCategories, refetch } = useTransactions()
  const { profile } = useProfile()
  const insets = useSafeAreaInsets()
  const [refreshing, setRefreshing] = useState(false)

  const level = levelFromXp(profile?.total_xp ?? 0).level
  const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    const { data: { session } } = await supabase.auth.getSession()
    await supabase.functions.invoke('plaid-sync-transactions', { headers: { Authorization: `Bearer ${session?.access_token}` } })
    await Promise.all([refetch(), refetchState()])
    setRefreshing(false)
  }, [refetch, refetchState])

  const top3 = topCategories.slice(0, 3)
  const segments = top3.map(c => ({ value: c.amount, color: getCategory(c.category).color }))

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 24, gap: 14 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontFamily: font.heading, fontSize: 23, color: colors.ink }}>Hey, {profile?.display_name ?? 'friend'}</Text>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: colors.inkSoft, marginTop: 2 }}>Level {level} · Bamboo Saver</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pill><View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors.coin, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: font.heading, fontSize: 11, color: '#8a5e10' }}>$</Text></View>
            <Text style={{ fontFamily: font.bodyXBold, fontSize: 14, color: colors.ink }}>{(profile?.total_xp ?? 0).toLocaleString()}</Text></Pill>
          <Pill><View style={{ width: 16, height: 16, borderRadius: 5, backgroundColor: colors.flame, transform: [{ rotate: '8deg' }] }} />
            <Text style={{ fontFamily: font.bodyXBold, fontSize: 14, color: colors.ink }}>{profile?.streak_days ?? 0}</Text></Pill>
        </View>
      </View>

      <MascotScene state={state} />

      {profile && <BudgetCard totalSpent={totalSpent} monthlyBudget={profile.monthly_budget} />}

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text style={{ fontFamily: font.heading, fontSize: 17, color: colors.ink }}>Where it's going</Text>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: colors.muted }}>
            {new Date().toLocaleString('en-US', { month: 'long' })}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Donut size={96} thickness={18} segments={segments.length ? segments : [{ value: 1, color: colors.trackBg }]}>
            <View style={{ alignItems: 'center' }}>
              <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: font.heading, fontSize: 15, color: colors.ink }}>{fmt(totalSpent)}</Text>
              <Text style={{ fontFamily: font.bodyBold, fontSize: 9, color: colors.muted, textTransform: 'uppercase' }}>spent</Text>
            </View>
          </Donut>
          <View style={{ flex: 1, gap: 9 }}>
            {top3.map((c) => {
              const cat = getCategory(c.category)
              return <CategoryRow key={c.category} color={cat.color} label={cat.label} amount={fmt(c.amount)} />
            })}
          </View>
        </View>
      </Card>

      <Card style={{ paddingVertical: 6 }}>
        <Text style={{ fontFamily: font.heading, fontSize: 15, color: colors.ink, paddingTop: 10, paddingBottom: 2 }}>
          Recent activity
        </Text>
        {recent.map((t, i, arr) => {
          const cat = getCategory(t.category)
          return <TransactionRow key={t.id} tint={`${cat.color}22`} dotColor={cat.color}
            name={t.merchant_name ?? 'Transaction'} sub={`${cat.label} · ${t.date}`}
            amount={`${t.is_income ? '+' : '−'}${fmt(t.amount)}`} positive={t.is_income}
            last={i === arr.length - 1} />
        })}
      </Card>
    </ScrollView>
  )
}
