export type Mood = 'thriving' | 'good' | 'neutral' | 'anxious' | 'critical'

export interface Profile {
  id: string
  display_name: string | null
  monthly_budget: number
  currency: string
  streak_days: number
  last_opened_date: string | null
  created_at: string
  total_xp: number
  share_code: string | null
}

export interface BankItem {
  id: string
  user_id: string
  plaid_item_id: string
  institution_name: string | null
  cursor: string | null
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  bank_item_id: string | null
  plaid_transaction_id: string | null
  amount: number
  merchant_name: string | null
  category: string | null
  date: string
  source: 'plaid' | 'manual'
  is_income: boolean
  dedup_key: string
}

export interface CharacterState {
  id: string
  user_id: string
  health: number
  mood: Mood
  last_message: string | null
  last_message_at: string | null
  last_message_spent: number | null
  updated_at: string
}

export interface CharacterMessage {
  id: string
  user_id: string
  message: string
  mood: Mood
  created_at: string
}

export interface XpEvent {
  id: string
  user_id: string
  amount: number
  reason: string
  dedup_key: string | null
  created_at: string
}

export interface UserBadge {
  user_id: string
  badge_key: string
  earned_at: string
}

export interface Friendship {
  user_id: string
  friend_id: string
  status: 'pending' | 'accepted'
  created_at: string
}
