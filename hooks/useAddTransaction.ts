import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { categoryMap } from '../lib/categories'
import { localISODate } from '../lib/dates'

export interface ManualInput { amount: number; categoryKey: string; isIncome: boolean }

export function buildManualRow(userId: string, input: ManualInput, today: string) {
  return {
    user_id: userId,
    bank_item_id: null,
    plaid_transaction_id: null,
    amount: input.amount,
    merchant_name: (categoryMap[input.categoryKey] ?? categoryMap['OTHER']).label,
    category: input.categoryKey,
    date: today,
    source: 'manual' as const,
    is_income: input.isIncome,
  }
}

export function useAddTransaction() {
  const [submitting, setSubmitting] = useState(false)

  async function submit(input: ManualInput) {
    setSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const today = localISODate()
      // Plain insert: manual rows get a unique default dedup_key, so identical
      // entries (two $5 coffees today) are all kept. Double-taps are prevented
      // by the `submitting` flag, not the DB.
      await supabase.from('transactions').insert(buildManualRow(user.id, input, today))
      const { data: { session } } = await supabase.auth.getSession()
      await supabase.functions.invoke('calculate-health', {
        body: { user_id: user.id },
        headers: { Authorization: `Bearer ${session?.access_token}` },
      })
    } finally {
      setSubmitting(false)
    }
  }

  return { submit, submitting }
}
