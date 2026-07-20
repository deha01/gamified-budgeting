import { planAwards } from '../supabase/functions/award-xp/logic'

describe('planAwards', () => {
  const base = {
    today: '2026-06-20', streakDays: 3, level: 2, underBudget: true,
    monthUnderBudget: false, hadNoSpendDay: false, existingBadges: [] as string[],
  }
  test('daily check-in awards 10 + under-budget bonus 15, deduped by day', () => {
    const out = planAwards(base)
    const checkin = out.events.find(e => e.dedup_key === 'checkin:2026-06-20')
    expect(checkin?.amount).toBe(25)
  })
  test('7-day streak grants first_week badge + streak xp once', () => {
    const out = planAwards({ ...base, streakDays: 7 })
    expect(out.badges).toContain('first_week')
    expect(out.events.find(e => e.dedup_key === 'streak7')?.amount).toBe(50)
  })
  test('does not regrant existing badge', () => {
    const out = planAwards({ ...base, streakDays: 7, existingBadges: ['first_week'] })
    expect(out.badges).not.toContain('first_week')
  })
})
