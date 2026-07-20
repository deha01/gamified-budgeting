import { useState } from 'react'
import { LinkSuccess, LinkExit } from 'react-native-plaid-link-sdk'
import { supabase } from '../lib/supabase'

export function usePlaidLink() {
  const [linkToken, setLinkToken] = useState<string | null>(null)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState<string | null>(null)

  async function fetchLinkToken() {
    setLoading(true)
    setError(null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await supabase.functions.invoke('plaid-link-token', {
        headers: { Authorization: `Bearer ${session?.access_token}` },
      })
      setLinkToken(res.data?.link_token ?? null)
    } catch (e) {
      setError('Failed to get link token')
    }
    setLoading(false)
  }

  async function onSuccess(success: LinkSuccess) {
    const { data: { session } } = await supabase.auth.getSession()
    await supabase.functions.invoke('plaid-exchange-token', {
      body: {
        public_token:     success.publicToken,
        institution_name: success.metadata.institution?.name ?? 'My Bank',
      },
      headers: { Authorization: `Bearer ${session?.access_token}` },
    })
    await supabase.functions.invoke('plaid-sync-transactions', {
      headers: { Authorization: `Bearer ${session?.access_token}` },
    })
  }

  function onExit(_exit: LinkExit) {
    setLinkToken(null)
  }

  return { linkToken, loading, error, fetchLinkToken, onSuccess, onExit }
}
