import React from 'react'
import { ScrollView, View, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useSquad } from '../../hooks/useSquad'
import { useProfile } from '../../hooks/useProfile'
import { Card } from '../../components/ui/Card'
import { Pill } from '../../components/ui/Pill'
import { colors, font } from '../../lib/theme'

export default function SquadScreen() {
  const { me, members } = useSquad()
  const { profile } = useProfile()
  const insets = useSafeAreaInsets()

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 24, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: font.heading, fontSize: 27, color: colors.ink }}>Saving Squad</Text>
        <Pill style={{ paddingHorizontal: 14, paddingVertical: 8 }}>
          <Text style={{ fontFamily: font.bodyXBold, fontSize: 13, color: colors.ink }}>This week</Text></Pill>
      </View>

      <View style={{ borderRadius: 26, padding: 20, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Text style={{ fontFamily: font.heading, fontSize: 40, color: '#fff' }}>#{me?.rank ?? '—'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.bodyXBold, fontSize: 16, color: '#fff' }}>You earned {me?.weekly_xp ?? 0} XP</Text>
          <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: 'rgba(255,255,255,0.9)' }}>Keep staying under budget to climb!</Text>
        </View>
      </View>

      <Card style={{ paddingVertical: 6 }}>
        {members.map((m, i, arr) => (
          <View key={m.user_id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12,
            borderBottomWidth: i === arr.length - 1 ? 0 : 1, borderBottomColor: colors.line }}>
            <Text style={{ fontFamily: font.bodyXBold, fontSize: 14, color: colors.muted, width: 18 }}>{m.rank}</Text>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.cat.green, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: font.heading, fontSize: 15, color: '#fff' }}>{m.name.charAt(0)}</Text>
            </View>
            <Text style={{ flex: 1, fontFamily: m.isMe ? font.bodyXBold : font.bodyBold, fontSize: 14, color: colors.ink }}>
              {m.name}<Text style={{ fontFamily: font.bodyBold, fontSize: 11, color: colors.primary }}>  Lv {m.level}</Text>
            </Text>
            <Text style={{ fontFamily: font.bodyXBold, fontSize: 14, color: colors.ink }}>{m.weekly_xp} XP</Text>
          </View>
        ))}
      </Card>

      <View style={{ borderRadius: 18, borderWidth: 2, borderColor: '#C9D6CE', borderStyle: 'dashed', paddingVertical: 14, alignItems: 'center' }}>
        <Text style={{ fontFamily: font.bodyXBold, fontSize: 14, color: colors.primary }}>
          + Invite a friend{profile?.share_code ? ` · code ${profile.share_code}` : ''}
        </Text>
      </View>
    </ScrollView>
  )
}
