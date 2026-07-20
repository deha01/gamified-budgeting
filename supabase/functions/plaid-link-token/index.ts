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

  const res = await fetch(`${PLAID_BASE}/link/token/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: Deno.env.get('PLAID_CLIENT_ID'),
      secret:    Deno.env.get('PLAID_SECRET'),
      client_name: 'Momo',
      user: { client_user_id: user.id },
      products: ['transactions'],
      country_codes: ['US'],
      language: 'en',
    }),
  })

  const data = await res.json()
  return new Response(JSON.stringify({ link_token: data.link_token }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
