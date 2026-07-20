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

  const { public_token, institution_name } = await req.json()

  const exchangeRes = await fetch(`${PLAID_BASE}/item/public_token/exchange`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id:    Deno.env.get('PLAID_CLIENT_ID'),
      secret:       Deno.env.get('PLAID_SECRET'),
      public_token,
    }),
  })
  const exchange = await exchangeRes.json()
  const { access_token, item_id } = exchange
  if (!exchangeRes.ok || !access_token) {
    console.error('plaid token exchange failed', exchange.error_code, exchange.error_message)
    return new Response(JSON.stringify({ error: exchange.error_code ?? 'exchange_failed' }), {
      status: 502, headers: { 'Content-Type': 'application/json' },
    })
  }

  const adminSupabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )
  const { error } = await adminSupabase.from('bank_items').upsert({
    user_id:            user.id,
    plaid_access_token: access_token,
    plaid_item_id:      item_id,
    institution_name,
  }, { onConflict: 'plaid_item_id' })

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
