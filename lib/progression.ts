// No imports — pure TypeScript for Deno + Node/Jest compatibility.

export const XP_PER_LEVEL = 1000

export const XP = {
  CHECK_IN: 10,
  UNDER_BUDGET_BONUS: 15,
  STREAK_7: 50,
  STREAK_30: 200,
  MONTH_UNDER: 150,
} as const

export function levelFromXp(totalXp: number) {
  const xp = Math.max(0, Math.floor(totalXp))
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  const intoLevel = xp % XP_PER_LEVEL
  return { level, intoLevel, perLevel: XP_PER_LEVEL, pct: intoLevel / XP_PER_LEVEL }
}

// Monday 00:00 UTC of the ISO week containing `now`, as YYYY-MM-DD.
export function startOfIsoWeek(now: Date): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const day = d.getUTCDay()            // 0=Sun..6=Sat
  const diff = (day === 0 ? 6 : day - 1) // days since Monday
  d.setUTCDate(d.getUTCDate() - diff)
  return d.toISOString().split('T')[0]
}

export function weeklyXp(events: { amount: number; created_at: string }[], now: Date): number {
  const start = startOfIsoWeek(now) // YYYY-MM-DD
  return events.reduce((sum, e) => {
    const day = e.created_at.slice(0, 10)
    return day >= start ? sum + e.amount : sum
  }, 0)
}

export function rankSquad(members: { user_id: string; weekly_xp: number }[]) {
  return [...members]
    .sort((a, b) => b.weekly_xp - a.weekly_xp)
    .map((m, i) => ({ ...m, rank: i + 1 }))
}

export function earnedBadgeKeys(input: {
  streakDays: number; level: number; monthUnderBudget: boolean; hadNoSpendDay: boolean
}): string[] {
  const keys: string[] = []
  if (input.streakDays >= 7) keys.push('first_week')
  if (input.monthUnderBudget) keys.push('under_budget')
  if (input.hadNoSpendDay) keys.push('no_spend')
  if (input.level >= 5) keys.push('level_5')
  if (input.level >= 10) keys.push('level_10')
  return keys
}
