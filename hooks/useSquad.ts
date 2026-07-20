import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { weeklyXp, rankSquad, levelFromXp } from '../lib/progression'

export interface SquadMember { user_id: string; name: string; weekly_xp: number; level: number; rank: number; isMe: boolean }

export function useSquad() {
  const [members, setMembers] = useState<SquadMember[]>([])
  const [myId, setMyId] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      setMyId(user.id)
      const { data: friends } = await supabase.from('friendships')
        .select('friend_id').eq('user_id', user.id).eq('status', 'accepted')
      const ids = [user.id, ...(friends ?? []).map(f => f.friend_id)]

      const { data: profiles } = await supabase.from('profiles')
        .select('id, display_name, total_xp').in('id', ids)
      const { data: events } = await supabase.from('xp_events')
        .select('user_id, amount, created_at').in('user_id', ids)

      const now = new Date()
      const base = (profiles ?? []).map(p => ({
        user_id: p.id,
        name: p.id === user.id ? 'You' : (p.display_name ?? 'Friend'),
        weekly_xp: weeklyXp((events ?? []).filter(e => e.user_id === p.id), now),
        level: levelFromXp(p.total_xp ?? 0).level,
        isMe: p.id === user.id,
      }))
      setMembers(rankSquad(base) as SquadMember[])
    })
  }, [])

  const me = members.find(m => m.user_id === myId) ?? null
  return { me, members, myRank: me?.rank ?? null }
}
