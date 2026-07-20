import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { planAwards, levelFromTotalXp } from './logic.ts'

serve(async (req) => {
  // Internal function: only callable with the service-role key (calculate-health
  // invokes it server-to-server). Reject any other caller so the public URL can't
  // be used to inflate arbitrary users' XP.
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const authHeader = req.headers.get('Authorization')
  if (authHeader !== `Bearer ${serviceKey}`) return new Response('Unauthorized', { status: 401 })

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)
  const { user_id } = await req.json()

  const today = new Date().toISOString().split('T')[0]
  const monthStart = today.slice(0, 7) + '-01'

  const { data: profile } = await admin.from('profiles')
    .select('total_xp, streak_days, monthly_budget, created_at').eq('id', user_id).single()
  if (!profile) return new Response('no profile', { status: 404 })

  const { data: state } = await admin.from('character_state').select('mood').eq('user_id', user_id).single()
  const underBudget = state?.mood === 'thriving' || state?.mood === 'good'

  const { data: monthTx } = await admin.from('transactions').select('amount, date')
    .eq('user_id', user_id).eq('is_income', false).gte('date', monthStart)
  // A no-spend day must be a *completed* day: check yesterday, only if it falls
  // inside the fetched month window and the account already existed then.
  // (Checking `today` would grant the badge on the first sync of any morning.)
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const hadNoSpendDay =
    yesterday >= monthStart &&
    profile.created_at.slice(0, 10) < yesterday &&
    !(monthTx ?? []).some((t: { date: string }) => t.date === yesterday)

  const { data: existing } = await admin.from('user_badges').select('badge_key').eq('user_id', user_id)
  const level = levelFromTotalXp(profile.total_xp)

  const plan = planAwards({
    today, streakDays: profile.streak_days, level, underBudget,
    monthUnderBudget: false, // month-end handled separately
    hadNoSpendDay, existingBadges: (existing ?? []).map((b: { badge_key: string }) => b.badge_key),
  })

  // Insert events idempotently (unique on user_id+dedup_key)
  for (const e of plan.events) {
    await admin.from('xp_events').upsert(
      { user_id, amount: e.amount, reason: e.reason, dedup_key: e.dedup_key },
      { onConflict: 'user_id,dedup_key', ignoreDuplicates: true },
    )
  }
  // Recompute total from the ledger (authoritative)
  const { data: all } = await admin.from('xp_events').select('amount').eq('user_id', user_id)
  const total = (all ?? []).reduce((s: number, e: { amount: number }) => s + e.amount, 0)
  await admin.from('profiles').update({ total_xp: total }).eq('id', user_id)

  for (const key of plan.badges) {
    await admin.from('user_badges').upsert(
      { user_id, badge_key: key },
      { onConflict: 'user_id,badge_key', ignoreDuplicates: true },
    )
  }

  return new Response(JSON.stringify({ total_xp: total, badges: plan.badges }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
