import { useCallback, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { supabase } from '../lib/supabase'
import { Transaction } from '../lib/database.types'
import { localMonthStart } from '../lib/dates'

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [recent, setRecent] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    // Month-scoped spend (budget math) + latest activity regardless of month,
    // so the dashboard isn't empty right after a month rolls over.
    const [{ data }, { data: latest }] = await Promise.all([
      supabase
        .from('transactions').select('*')
        .eq('user_id', user.id)
        .eq('is_income', false)
        .gte('date', localMonthStart())
        .order('date', { ascending: false }),
      supabase
        .from('transactions').select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .limit(3),
    ])
    setTransactions(data ?? [])
    setRecent(latest ?? [])
    setLoading(false)
  }, [])

  // Refetch whenever the screen gains focus (also covers initial mount),
  // so totals update after adding a manual transaction on another tab.
  useFocusEffect(useCallback(() => { refetch() }, [refetch]))

  const totalSpent = transactions.reduce((s, t) => s + t.amount, 0)

  const byCategory = transactions.reduce<Record<string, number>>((acc, t) => {
    const key = t.category ?? 'OTHER'
    acc[key] = (acc[key] ?? 0) + t.amount
    return acc
  }, {})

  const topCategories = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4)
    .map(([category, amount]) => ({ category, amount }))

  return { transactions, recent, loading, totalSpent, topCategories, refetch }
}
