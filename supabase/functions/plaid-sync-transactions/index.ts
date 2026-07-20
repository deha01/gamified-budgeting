import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const PLAID_BASE = Deno.env.get('PLAID_ENV') === 'sandbox'
  ? 'https://sandbox.plaid.com'
  : 'https://production.plaid.com'

serve(async (req) => {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return new Response('Unauthorized', { status: 401 })

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } }
  )
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('Unauthorized', { status: 401 })

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const { data: items } = await admin
    .from('bank_items').select('*').eq('user_id', user.id)
  if (!items?.length) return new Response(JSON.stringify({ synced: 0 }), { headers: { 'Content-Type': 'application/json' } })

  let totalSynced = 0

  for (const item of items) {
    let cursor  = item.cursor
    let hasMore = true

    while (hasMore) {
      const body: Record<string, unknown> = {
        client_id:    Deno.env.get('PLAID_CLIENT_ID'),
        secret:       Deno.env.get('PLAID_SECRET'),
        access_token: item.plaid_access_token,
      }
      if (cursor) body.cursor = cursor

      const res  = await fetch(`${PLAID_BASE}/transactions/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok || data.error_code) {
        console.error('plaid /transactions/sync failed', data.error_code, data.error_message)
        return new Response(JSON.stringify({ error: data.error_code ?? 'plaid_sync_failed' }), {
          status: 502, headers: { 'Content-Type': 'application/json' },
        })
      }

      const added = [...(data.added ?? []), ...(data.modified ?? [])]
      if (added.length > 0) {
        const rows = added.map((t: any) => {
          const merchant = t.merchant_name ?? t.name ?? null
          const amount   = Math.abs(t.amount)
          return {
            user_id:              user.id,
            bank_item_id:         item.id,
            plaid_transaction_id: t.transaction_id,
            amount,
            merchant_name:        merchant,
            category:             t.personal_finance_category?.primary ?? null,
            date:                 t.date,
            // Plaid amounts: positive = money out, negative = money in.
            // Flag inflows so health/spend calculations can exclude them.
            is_income:            t.amount < 0,
            // Deterministic key dedups sandbox re-links (same logical txn, new
            // plaid_transaction_id). toFixed(2) matches numeric(10,2)::text so
            // it agrees with the migration backfill.
            dedup_key:            `${merchant ?? ''}|${amount.toFixed(2)}|${t.date}`,
          }
        })
        await admin.from('transactions').upsert(rows, {
          onConflict: 'user_id,dedup_key',
          ignoreDuplicates: true,
        })
        totalSynced += rows.length
      }

      cursor  = data.next_cursor
      hasMore = data.has_more
    }

    if (cursor) await admin.from('bank_items').update({ cursor }).eq('id', item.id)
  }

  await admin.functions.invoke('calculate-health', { body: { user_id: user.id } })

  return new Response(JSON.stringify({ synced: totalSynced }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
