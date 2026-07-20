export interface Category {
  label: string
  emoji: string
  color: string
}

export const categoryMap: Record<string, Category> = {
  'FOOD_AND_DRINK':      { label: 'Dining',       emoji: '🍔', color: '#FBBF24' },
  'GENERAL_MERCHANDISE': { label: 'Shopping',      emoji: '🛍', color: '#F472B6' },
  'TRANSPORTATION':      { label: 'Transport',     emoji: '🚗', color: '#60A5FA' },
  'ENTERTAINMENT':       { label: 'Entertainment', emoji: '🎬', color: '#A78BFA' },
  'GROCERIES':           { label: 'Groceries',     emoji: '🛒', color: '#34D399' },
  'MEDICAL':             { label: 'Health',        emoji: '💊', color: '#94A3B8' },
  'OTHER':               { label: 'Other',         emoji: '📦', color: '#94A3B8' },
}

export function getCategory(plaidCategory: string | null): Category {
  if (!plaidCategory) return categoryMap['OTHER']
  const key = Object.keys(categoryMap).find(k =>
    plaidCategory.toUpperCase().includes(k)
  )
  return categoryMap[key ?? 'OTHER']
}

export function getFeelingEmoji(amount: number, categoryAvg: number): string {
  const ratio = amount / (categoryAvg || amount)
  if (ratio <= 1.0) return '😊'
  if (ratio <= 1.3) return '😑'
  if (ratio <= 2.0) return '😟'
  return '🥲'
}
