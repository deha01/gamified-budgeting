import React from 'react'
import { ScrollView, View, Text, Image, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useProfile } from '../../hooks/useProfile'
import { useProgression } from '../../hooks/useProgression'
import { Card } from '../../components/ui/Card'
import { StatTile } from '../../components/ui/StatTile'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { getMomoAsset } from '../../lib/momo'
import { BADGES } from '../../lib/badges'
import { supabase } from '../../lib/supabase'
import { colors, font, radius } from '../../lib/theme'

const SETTINGS = ['Budget', 'Linked accounts', 'Notifications']

export default function ProfileScreen() {
  const { profile } = useProfile()
  const prog = useProgression()
  const { level, intoLevel, pct, badges, badgeCount } = prog
  const perLevelXp = 1000
  const insets = useSafeAreaInsets()

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 24, gap: 16 }}>

      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 124, height: 124, borderRadius: 62, backgroundColor: colors.scene1, overflow: 'hidden',
          borderWidth: 5, borderColor: colors.cat.green }}>
          <Image source={getMomoAsset('good')} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
        </View>
        <View style={{ backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 3, marginTop: -14 }}>
          <Text style={{ fontFamily: font.heading, fontSize: 12, color: '#fff' }}>LVL {level}</Text>
        </View>
        <Text style={{ fontFamily: font.heading, fontSize: 22, color: colors.ink, marginTop: 8 }}>{profile?.display_name ?? 'friend'}</Text>
        <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: colors.primary }}>Bamboo Saver · {profile?.streak_days ?? 0}-day streak</Text>
        <View style={{ width: 240, marginTop: 12 }}>
          <ProgressBar pct={pct} height={10} fill={colors.primary} />
          <Text style={{ fontFamily: font.bodyBold, fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 6 }}>
            {intoLevel} / {perLevelXp} XP to Level {level + 1}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <StatTile value={`${prog.totalXp.toLocaleString()}`} label="Total XP" color={colors.primary} />
        <StatTile value={`${profile?.streak_days ?? 0}`} label="Streak" color={colors.flame} />
        <StatTile value={`${badgeCount}`} label="Badges" color={colors.cat.violet} />
      </View>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text style={{ fontFamily: font.heading, fontSize: 16, color: colors.ink }}>Badges</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {BADGES.slice(0, 4).map((b) => {
            const earned = badges.has(b.key)
            return (
              <View key={b.key} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: earned ? b.gradient[1] : '#EEF3EF',
                  borderWidth: earned ? 0 : 2, borderColor: '#C9D6CE', borderStyle: 'dashed' }} />
                <Text style={{ fontFamily: font.bodyBold, fontSize: 10, color: earned ? '#5b6b62' : colors.faint, marginTop: 6 }}>{earned ? b.name : 'Locked'}</Text>
              </View>
            )
          })}
        </View>
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        {SETTINGS.map((s) => (
          <View key={s} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
            borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <Text style={{ fontFamily: font.bodyBold, fontSize: 15, color: colors.ink }}>{s}</Text>
            <Text style={{ marginLeft: 'auto', color: '#c4ccc6' }}>›</Text>
          </View>
        ))}
        <Pressable onPress={() => supabase.auth.signOut()} style={{ paddingVertical: 14 }}>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 15, color: colors.danger }}>Sign out</Text>
        </Pressable>
      </Card>
    </ScrollView>
  )
}
