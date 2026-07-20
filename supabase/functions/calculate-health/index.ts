import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { calculateHealth } from './logic.ts'

serve(async (req) => {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return new Response('Unauthorized', { status: 401 })

  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)

  // Server-to-server callers (plaid-sync) may target any user via the body;
  // end users can only recompute their own state.
  let user_id: string
  if (authHeader === `Bearer ${serviceKey}`) {
    user_id = (await req.json()).user_id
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

  const { data: profile } = await admin
    .from('profiles').select('monthly_budget').eq('id', user_id).single()
  if (!profile) return new Response('Profile not found', { status: 404 })

  const now        = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  const { data: txns } = await admin
    .from('transactions')
    .select('amount')
    .eq('user_id', user_id)
    .eq('is_income', false)
    .gte('date', monthStart)

  const spendingSoFar = (txns ?? []).reduce((sum, t) => sum + t.amount, 0)
  const daysInMonth   = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const daysElapsed   = now.getDate()

  const result = calculateHealth({
    monthlyBudget: profile.monthly_budget,
    daysInMonth,
    daysElapsed,
    spendingSoFar,
  })

  const { data: prev } = await admin
    .from('character_state').select('mood, last_message_spent').eq('user_id', user_id).single()

  await admin.from('character_state').upsert({
    user_id,
    health:     result.health,
    mood:       result.mood,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' })

  // Regenerate Momo's message (force bypasses the 1/hour rate limit) when the
  // bubble would contradict reality: the mood changed, or spending has drifted
  // far enough that the dollar figure quoted in the message is misleading.
  const moodChanged = prev != null && prev.mood !== result.mood
  // NULL baseline = message predates spend tracking; regenerate once to seed it.
  const spentDrift = prev != null && (
    prev.last_message_spent == null ||
    Math.abs(spendingSoFar - prev.last_message_spent) >= Math.max(25, profile.monthly_budget * 0.05)
  )
  if (moodChanged || spentDrift) {
    await admin.functions.invoke('character-message', {
      body: { user_id, force: true },
    }).catch(() => {})
  }

  await admin.functions.invoke('award-xp', { body: { user_id } }).catch(() => {})

  return new Response(JSON.stringify(result), {
    headers: { 'Content-Type': 'application/json' },
  })
})
