// No imports — pure TypeScript for Deno + Node/Jest compatibility

export const XP_PER_LEVEL = 1000
export function levelFromTotalXp(totalXp: number): number {
  return Math.floor(Math.max(0, totalXp) / XP_PER_LEVEL) + 1
}

export const XP = { CHECK_IN: 10, UNDER_BUDGET_BONUS: 15, STREAK_7: 50, STREAK_30: 200, MONTH_UNDER: 150 }

interface AwardInput {
  today: string; streakDays: number; level: number; underBudget: boolean
  monthUnderBudget: boolean; hadNoSpendDay: boolean; existingBadges: string[]
}

export function planAwards(i: AwardInput) {
  const events: { amount: number; reason: string; dedup_key: string }[] = []
  const has = new Set(i.existingBadges)
  const badges: string[] = []

  const checkin = XP.CHECK_IN + (i.underBudget ? XP.UNDER_BUDGET_BONUS : 0)
  events.push({ amount: checkin, reason: 'check_in', dedup_key: `checkin:${i.today}` })

  if (i.streakDays >= 7) {
    events.push({ amount: XP.STREAK_7, reason: 'streak_7', dedup_key: 'streak7' })
    if (!has.has('first_week')) badges.push('first_week')
  }
  if (i.streakDays >= 30) {
    events.push({ amount: XP.STREAK_30, reason: 'streak_30', dedup_key: 'streak30' })
  }
  if (i.monthUnderBudget) {
    const key = `month_under:${i.today.slice(0, 7)}`
    events.push({ amount: XP.MONTH_UNDER, reason: 'month_under', dedup_key: key })
    if (!has.has('under_budget')) badges.push('under_budget')
  }
  if (i.hadNoSpendDay && !has.has('no_spend')) badges.push('no_spend')
  if (i.level >= 5 && !has.has('level_5')) badges.push('level_5')
  if (i.level >= 10 && !has.has('level_10')) badges.push('level_10')

  const xpDelta = events.reduce((s, e) => s + e.amount, 0)
  return { events, badges, xpDelta }
}
