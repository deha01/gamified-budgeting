import { useCallback, useEffect, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { supabase } from '../lib/supabase'
import { CharacterState } from '../lib/database.types'

const HOUR_MS = 60 * 60 * 1000

export function useCharacterState() {
  const [state, setState] = useState<CharacterState | null>(null)
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data } = await supabase
      .from('character_state').select('*').eq('user_id', user.id).single()
    setState(data)
    setLoading(false)

    // Momo's message is only generated on demand — ask for a fresh one when
    // the current one is stale. The server rate-limits to 1/hour, so this is
    // at most one Claude call per hour.
    const stale = !data?.last_message_at ||
      Date.now() - new Date(data.last_message_at).getTime() > HOUR_MS
    if (data && stale) {
      const { data: { session } } = await supabase.auth.getSession()
      const { data: res } = await supabase.functions.invoke('character-message', {
        body: {},
        headers: { Authorization: `Bearer ${session?.access_token}` },
      })
      if (res?.message && !res.cached) {
        const { data: next } = await supabase
          .from('character_state').select('*').eq('user_id', user.id).single()
        if (next) setState(next)
      }
    }
  }, [])

  // Refetch whenever the screen gains focus so mood changes show up even
  // without a realtime event (e.g. after adding a transaction on another tab).
  useFocusEffect(useCallback(() => { refetch() }, [refetch]))

  useEffect(() => {
    let sub: ReturnType<typeof supabase.channel> | null = null
    let cancelled = false

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (cancelled || !user) return
      sub = supabase.channel(`character_state:${user.id}`)
        .on('postgres_changes', {
          event: '*', schema: 'public', table: 'character_state',
          filter: `user_id=eq.${user.id}`,
        }, ({ new: next }) => {
          // DELETE events carry an empty `new` payload — don't clobber state with {}
          if (!cancelled && (next as CharacterState)?.user_id) setState(next as CharacterState)
        })
        .subscribe()
    })

    return () => { cancelled = true; if (sub) supabase.removeChannel(sub) }
  }, [])

  return { state, loading, refetch }
}
