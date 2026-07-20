import {
  XP_PER_LEVEL, levelFromXp, startOfIsoWeek, weeklyXp, rankSquad, earnedBadgeKeys,
} from '../lib/progression'

describe('levelFromXp', () => {
  test('level 1 at 0 xp', () => {
    expect(levelFromXp(0)).toEqual({ level: 1, intoLevel: 0, perLevel: 1000, pct: 0 })
  })
  test('level 7 with 700 into level', () => {
    const r = levelFromXp(6700)
    expect(r.level).toBe(7)
    expect(r.intoLevel).toBe(700)
    expect(r.pct).toBeCloseTo(0.7)
  })
  test('exact level boundary rolls over', () => {
    expect(levelFromXp(1000).level).toBe(2)
    expect(levelFromXp(1000).intoLevel).toBe(0)
  })
})

describe('startOfIsoWeek', () => {
  test('Wednesday maps to Monday of same week (UTC)', () => {
    // 2026-06-17 is a Wednesday
    expect(startOfIsoWeek(new Date('2026-06-17T15:00:00Z'))).toBe('2026-06-15')
  })
  test('Monday maps to itself', () => {
    expect(startOfIsoWeek(new Date('2026-06-15T00:30:00Z'))).toBe('2026-06-15')
  })
  test('Sunday maps to previous Monday', () => {
    // 2026-06-21 is a Sunday
    expect(startOfIsoWeek(new Date('2026-06-21T10:00:00Z'))).toBe('2026-06-15')
  })
})

describe('weeklyXp', () => {
  const now = new Date('2026-06-17T12:00:00Z')
  test('sums only events on/after week start', () => {
    const events = [
      { amount: 10, created_at: '2026-06-16T09:00:00Z' }, // in week
      { amount: 25, created_at: '2026-06-15T00:00:00Z' }, // week start, in
      { amount: 99, created_at: '2026-06-14T23:59:00Z' }, // before, out
    ]
    expect(weeklyXp(events, now)).toBe(35)
  })
  test('includes event on start day even at end of day', () => {
    const events = [
      { amount: 50, created_at: '2026-06-15T23:59:00Z' }, // week-start day, end of day
    ]
    expect(weeklyXp(events, now)).toBe(50)
  })
})

describe('rankSquad', () => {
  test('ranks by weekly_xp desc, 1-indexed', () => {
    const out = rankSquad([
      { user_id: 'a', weekly_xp: 100 },
      { user_id: 'b', weekly_xp: 300 },
      { user_id: 'c', weekly_xp: 200 },
    ])
    expect(out.map(m => [m.user_id, m.rank])).toEqual([['b', 1], ['c', 2], ['a', 3]])
  })
})

describe('earnedBadgeKeys', () => {
  test('7-day streak earns first_week', () => {
    expect(earnedBadgeKeys({ streakDays: 7, level: 3, monthUnderBudget: false, hadNoSpendDay: false }))
      .toContain('first_week')
  })
  test('level 5 earns level_5 but not level_10', () => {
    const keys = earnedBadgeKeys({ streakDays: 0, level: 5, monthUnderBudget: false, hadNoSpendDay: false })
    expect(keys).toContain('level_5')
    expect(keys).not.toContain('level_10')
  })
  test('no_spend and under_budget gated by flags', () => {
    expect(earnedBadgeKeys({ streakDays: 0, level: 1, monthUnderBudget: true, hadNoSpendDay: true }))
      .toEqual(expect.arrayContaining(['under_budget', 'no_spend']))
  })
})
