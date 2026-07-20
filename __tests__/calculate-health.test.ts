import { calculateHealth } from '../supabase/functions/calculate-health/logic'

describe('calculateHealth', () => {
  const base = { monthlyBudget: 1000, daysInMonth: 30 }

  it('thriving when well under pace', () => {
    const result = calculateHealth({ ...base, daysElapsed: 15, spendingSoFar: 300 })
    expect(result.mood).toBe('thriving')
    expect(result.health).toBeGreaterThanOrEqual(80)
  })

  it('good when slightly under pace', () => {
    const result = calculateHealth({ ...base, daysElapsed: 15, spendingSoFar: 450 })
    expect(result.mood).toBe('good')
    expect(result.health).toBeGreaterThanOrEqual(60)
  })

  it('neutral when at pace', () => {
    const result = calculateHealth({ ...base, daysElapsed: 15, spendingSoFar: 550 })
    expect(result.mood).toBe('neutral')
  })

  it('anxious when over pace', () => {
    const result = calculateHealth({ ...base, daysElapsed: 15, spendingSoFar: 700 })
    expect(result.mood).toBe('anxious')
  })

  it('critical when far over', () => {
    const result = calculateHealth({ ...base, daysElapsed: 15, spendingSoFar: 900 })
    expect(result.mood).toBe('critical')
  })

  it('caps health at 100 with zero spending', () => {
    const result = calculateHealth({ ...base, daysElapsed: 15, spendingSoFar: 0 })
    expect(result.health).toBe(100)
    expect(result.mood).toBe('thriving')
  })

  it('keeps health within 0–100 across the whole ratio range', () => {
    for (let spend = 0; spend <= 3000; spend += 50) {
      const { health } = calculateHealth({ ...base, daysElapsed: 15, spendingSoFar: spend })
      expect(health).toBeGreaterThanOrEqual(0)
      expect(health).toBeLessThanOrEqual(100)
    }
  })

  it('handles a zero budget without NaN', () => {
    expect(calculateHealth({ monthlyBudget: 0, daysInMonth: 30, daysElapsed: 15, spendingSoFar: 0 }).mood).toBe('thriving')
    expect(calculateHealth({ monthlyBudget: 0, daysInMonth: 30, daysElapsed: 15, spendingSoFar: 10 })).toMatchObject({ mood: 'critical', health: 0 })
  })

  it('defaults to good on day 0', () => {
    const result = calculateHealth({ ...base, daysElapsed: 0, spendingSoFar: 0 })
    expect(result.mood).toBe('good')
    expect(result.health).toBe(70)
  })
})
