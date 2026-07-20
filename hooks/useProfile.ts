import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Profile } from '../lib/database.types'
import { levelFromXp } from '../lib/progression'
import { localISODate } from '../lib/dates'

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return

      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (!data) return

      const today     = localISODate()
      const yesterday = localISODate(new Date(Date.now() - 86400000))
      const newStreak = data.last_opened_date === yesterday
        ? data.streak_days + 1
        : data.last_opened_date === today ? data.streak_days : 1

      if (data.last_opened_date !== today) {
        await supabase.from('profiles')
          .update({ streak_days: newStreak, last_opened_date: today })
          .eq('id', user.id)
      }
      setProfile({ ...data, streak_days: newStreak, last_opened_date: today })
    })
  }, [])

  const level = profile ? levelFromXp(profile.total_xp).level : 1
  return { profile, level }
}
