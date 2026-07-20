import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { levelFromXp, weeklyXp } from '../lib/progression'

export function useProgression() {
  const [totalXp, setTotalXp] = useState(0)
  const [badges, setBadges] = useState<Set<string>>(new Set())
  const [weekly, setWeekly] = useState(0)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('total_xp').eq('id', user.id).single()
        .then(({ data }) => setTotalXp(data?.total_xp ?? 0))
      supabase.from('user_badges').select('badge_key').eq('user_id', user.id)
        .then(({ data }) => setBadges(new Set((data ?? []).map(b => b.badge_key))))
      supabase.from('xp_events').select('amount, created_at').eq('user_id', user.id)
        .then(({ data }) => setWeekly(weeklyXp(data ?? [], new Date())))
    })
  }, [])

  const { level, intoLevel, pct } = levelFromXp(totalXp)
  return { totalXp, level, intoLevel, pct, badges, badgeCount: badges.size, weeklyXp: weekly }
}
