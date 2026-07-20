import { useCallback, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { supabase } from '../lib/supabase'
import { Transaction } from '../lib/database.types'
import { localMonthStart } from '../lib/dates'

export function useMonthlySpending() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [prevTotal, setPrevTotal] = useState(0)

  const refetch = useCallback(async () => {
    const monthStart = localMonthStart()
    const prevStart = localMonthStart(new Date(), -1)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    supabase.from('transactions').select('*').eq('user_id', user.id).eq('is_income', false)
      .gte('date', monthStart).order('date', { ascending: false })
      .then(({ data }) => setTransactions(data ?? []))
    supabase.from('transactions').select('amount').eq('user_id', user.id).eq('is_income', false)
      .gte('date', prevStart).lt('date', monthStart)
      .then(({ data }) => setPrevTotal((data ?? []).reduce((s, t) => s + t.amount, 0)))
  }, [])

  // Refetch on focus so the tab reflects manual adds made since last visit.
  useFocusEffect(useCallback(() => { refetch() }, [refetch]))

  const totalSpent = transactions.reduce((s, t) => s + t.amount, 0)
  const deltaPct = prevTotal > 0 ? (totalSpent - prevTotal) / prevTotal : 0

  const map = transactions.reduce<Record<string, number>>((acc, t) => {
    const k = t.category ?? 'OTHER'; acc[k] = (acc[k] ?? 0) + t.amount; return acc
  }, {})
  const byCategory = Object.entries(map).sort(([, a], [, b]) => b - a)
    .map(([category, amount]) => ({ category, amount, pct: totalSpent > 0 ? amount / totalSpent : 0 }))

  return { transactions, totalSpent, prevTotal, deltaPct, byCategory, refetch }
}
