import { getCategory, getFeelingEmoji } from '../lib/categories'

describe('getCategory', () => {
  it('maps FOOD_AND_DRINK to Dining', () => {
    expect(getCategory('FOOD_AND_DRINK')).toMatchObject({ label: 'Dining', emoji: '🍔' })
  })
  it('falls back to Other for unknown', () => {
    expect(getCategory('UNKNOWN_CATEGORY')).toMatchObject({ label: 'Other' })
  })
  it('handles null', () => {
    expect(getCategory(null)).toMatchObject({ label: 'Other' })
  })
})

describe('getFeelingEmoji', () => {
  it('returns 😊 for on-average spend', () => {
    expect(getFeelingEmoji(10, 10)).toBe('😊')
  })
  it('returns 😑 for slightly above average', () => {
    expect(getFeelingEmoji(12, 10)).toBe('😑')
  })
  it('returns 😟 for notably above average', () => {
    expect(getFeelingEmoji(18, 10)).toBe('😟')
  })
  it('returns 🥲 for large outlier', () => {
    expect(getFeelingEmoji(25, 10)).toBe('🥲')
  })
})
