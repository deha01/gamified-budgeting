// Mock supabase so the module can be imported without EXPO_PUBLIC_ env vars
jest.mock('../lib/supabase', () => ({ supabase: {} }))

import { buildManualRow } from '../hooks/useAddTransaction'

describe('buildManualRow', () => {
  test('expense row is manual, unlinked, positive amount', () => {
    const row = buildManualRow('u1', { amount: 54.2, categoryKey: 'GROCERIES', isIncome: false }, '2026-06-20')
    expect(row).toMatchObject({
      user_id: 'u1', amount: 54.2, category: 'GROCERIES', source: 'manual',
      bank_item_id: null, plaid_transaction_id: null, is_income: false, date: '2026-06-20',
    })
    expect(row.merchant_name).toBe('Groceries')
  })
  test('income row sets is_income true', () => {
    const row = buildManualRow('u1', { amount: 10, categoryKey: 'OTHER', isIncome: true }, '2026-06-20')
    expect(row.is_income).toBe(true)
  })
})
