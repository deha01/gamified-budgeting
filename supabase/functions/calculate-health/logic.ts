// No imports — pure TypeScript for Deno + Node/Jest compatibility
type Mood = 'thriving' | 'good' | 'neutral' | 'anxious' | 'critical'

interface HealthInput {
  monthlyBudget: number
  daysInMonth:   number
  daysElapsed:   number
  spendingSoFar: number
}

interface HealthResult {
  health: number
  mood:   Mood
  ratio:  number
}

export function calculateHealth({
  monthlyBudget,
  daysInMonth,
  daysElapsed,
  spendingSoFar,
}: HealthInput): HealthResult {
  if (daysElapsed === 0) return { health: 70, mood: 'good', ratio: 0 }

  const paceBudget = monthlyBudget * (daysElapsed / daysInMonth)
  // Guard division by zero (budget 0): no spend is fine, any spend is critical.
  const ratio = paceBudget > 0
    ? spendingSoFar / paceBudget
    : spendingSoFar > 0 ? Infinity : 0

  // Each mood band maps linearly onto its health range (health always 0–100).
  if (ratio < 0.80) return { health: Math.round(80 + ((0.8 - ratio) / 0.8) * 20), mood: 'thriving', ratio }
  if (ratio < 1.00) return { health: Math.round(60 + ((1.0 - ratio) / 0.2) * 19), mood: 'good',     ratio }
  if (ratio < 1.20) return { health: Math.round(40 + ((1.2 - ratio) / 0.2) * 19), mood: 'neutral',  ratio }
  if (ratio < 1.50) return { health: Math.round(20 + ((1.5 - ratio) / 0.3) * 19), mood: 'anxious',  ratio }
  return { health: Math.max(0, Math.round(19 - (ratio - 1.5) * 40)), mood: 'critical', ratio }
}
