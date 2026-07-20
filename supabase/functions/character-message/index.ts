import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Anthropic from 'https://esm.sh/@anthropic-ai/sdk@0.24.0'

const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') })

const PERSONALITY = `You are Momo, a panda savings companion. You are The Hype Friend — unhinged with enthusiasm, caring but never mean, speak in casual internet language. Keep messages under 2 sentences. Reference specific spending data when available. Never suggest cutting back on necessities (groceries, rent, utilities, medicine, transit) — only ever suggest trimming discretionary spending like dining out, shopping, or entertainment. Do NOT add quotes around your response.`

const MOOD_CONTEXT: Record<string, string> = {
  thriving: 'The user is crushing their budget goal and well under pace. You are ecstatic.',
  good:     'The user is on track. You are pleased and encouraging.',
  neutral:  'The user is slightly over pace but recoverable. You are gently nudging.',
  anxious:  'The user is meaningfully over budget. You are worried but still caring.',
  critical: 'The user is way over budget. You are alarmed but not mean.',
}

// Categories it's reasonable to tell the user to cut back on. Anything else
// (groceries, medical, rent, transit) is a necessity — advice lines must never
// target those.
const DISCRETIONARY = new Set(['FOOD_AND_DRINK', 'GENERAL_MERCHANDISE', 'ENTERTAINMENT', 'TRAVEL'])

// In-character fallbacks used when the Claude API is unavailable (no credits,
// outage). {spent} and {merchant} are interpolated with real data; {treat} is
// the biggest *discretionary* merchant (generic "treats" when there is none),
// so advice lines never tell the user to stop buying necessities.
const FALLBACK_MESSAGES: Record<string, string[]> = {
  thriving: [
    "YOU'RE CRUSHING IT!! 🐼✨ Only {spent} this month — I'm literally glowing rn!!",
    "BESTIE. {spent} spent and we're UNDER pace?? You're my hero, no notes!!",
    "The way you're saving?? ICONIC. {spent} this month — keep this energy!!",
  ],
  good: [
    "We're on track bestie!! {spent} spent and Momo approves 🐼💚",
    "Solid month so far — {spent} in and cruising. Proud of you!!",
    "Look at you being responsible!! {spent} spent, right on pace 💪",
  ],
  neutral: [
    "Okok we're a *little* spendy — {spent} already. Nothing we can't fix bestie!",
    "Eyes on the prize!! {spent} in — maybe let's chill on {treat} for a bit? 👀",
    "We're slightly over pace ({spent}) but I BELIEVE in the comeback arc!!",
  ],
  anxious: [
    "Bestie I'm sweating a lil 😰 {spent} already this month — can we slow down?",
    "That {merchant} run took us to {spent}... Momo is nervously chewing bamboo rn.",
    "We're over budget pace ({spent}) and I'm worried!! Comeback starts NOW ok?",
  ],
  critical: [
    "SOS!! 🚨 {spent} this month — Momo's pockets are EMPTY. Emergency bamboo budget time!!",
    "Bestie... {spent}. I'm not mad, I'm just holding an SOS sign. Let's regroup!!",
    "This is a code red 🚨 {spent} spent — no more {treat} until we recover, deal?",
  ],
}

function fallbackMessage(mood: string, totalSpent: number, topMerchant: string, treat: string, lastMessage: string | null): string {
  const pool = FALLBACK_MESSAGES[mood] ?? FALLBACK_MESSAGES.good
  // Avoid repeating the message currently on screen when possible.
  const candidates = pool.filter((t) => interpolate(t, totalSpent, topMerchant, treat) !== lastMessage)
  const pick = (candidates.length ? candidates : pool)[Math.floor(Math.random() * (candidates.length || pool.length))]
  return interpolate(pick, totalSpent, topMerchant, treat)
}

function interpolate(t: string, totalSpent: number, topMerchant: string, treat: string): string {
  return t
    .replaceAll('{spent}', `$${totalSpent.toFixed(2)}`)
    .replaceAll('{merchant}', topMerchant)
    .replaceAll('{treat}', treat)
}

serve(async (req) => {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return new Response('Unauthorized', { status: 401 })

  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)

  const body = await req.json()
  const force = body.force ?? false

  // Only service-role callers may target arbitrary users; end users get their
  // own message (prevents burning Claude credits / bypassing the rate limit
  // for other user_ids).
  let user_id: string
  if (authHeader === `Bearer ${serviceKey}`) {
    user_id = body.user_id
  } else {
    const asUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    )
    const { data: { user } } = await asUser.auth.getUser()
    if (!user) return new Response('Unauthorized', { status: 401 })
    user_id = user.id
  }
  if (!user_id) return new Response('Missing user_id', { status: 400 })

  const { data: state } = await admin
    .from('character_state').select('*').eq('user_id', user_id).single()
  if (!state) return new Response('No character state', { status: 404 })

  if (!force && state.last_message_at) {
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    if (state.last_message_at > hourAgo) {
      return new Response(JSON.stringify({ message: state.last_message, cached: true }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }

  const now        = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  const { data: txns } = await admin
    .from('transactions').select('amount, merchant_name, category')
    .eq('user_id', user_id).eq('is_income', false).gte('date', monthStart)
    .order('amount', { ascending: false })

  const topMerchant = txns?.[0]?.merchant_name ?? 'unknown'
  const totalSpent  = (txns ?? []).reduce((s, t) => s + t.amount, 0)
  // Biggest discretionary purchase — the only kind advice may target.
  const treat = (txns ?? []).find((t) => DISCRETIONARY.has(t.category ?? ''))?.merchant_name ?? 'treats'

  const userContent = `Mood: ${state.mood}. ${MOOD_CONTEXT[state.mood]}
Health score: ${state.health}/100.
Total spent this month: $${totalSpent.toFixed(2)}.
Biggest recent purchase: ${topMerchant}.
Biggest discretionary purchase (the only one you may suggest cutting back on): ${treat}.
Write a short in-character message for Momo to say right now.`

  let message: string
  try {
    const response = await anthropic.messages.create({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: 120,
      system:     PERSONALITY,
      messages:   [{ role: 'user', content: userContent }],
    })
    message = (response.content[0] as { text: string }).text.trim()
  } catch (e) {
    // API unavailable (no credits, outage) — fall back to an in-character
    // template with real data so Momo keeps talking without API spend.
    console.error('anthropic call failed, using fallback', e instanceof Error ? e.message : e)
    message = fallbackMessage(state.mood, totalSpent, topMerchant, treat, state.last_message)
  }

  const now_iso = new Date().toISOString()
  await admin.from('character_state').update({
    last_message:       message,
    last_message_at:    now_iso,
    last_message_spent: totalSpent,
  }).eq('user_id', user_id)

  await admin.from('character_messages').insert({
    user_id,
    message,
    mood: state.mood,
    created_at: now_iso,
  })

  return new Response(JSON.stringify({ message }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
