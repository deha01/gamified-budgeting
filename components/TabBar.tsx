import React from 'react'
import { View, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path, Rect, Circle } from 'react-native-svg'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { colors, shadow } from '../lib/theme'

const ICONS: Record<string, (active: boolean) => React.ReactNode> = {
  index: (a) => <Svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke={a ? colors.primary : '#A6B1A9'} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round"><Path d="M3 10.5 12 3l9 7.5" /><Path d="M5.2 9.4V20h13.6V9.4" /></Svg>,
  spending: (a) => <Svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke={a ? colors.primary : '#A6B1A9'} strokeWidth={2.1} strokeLinecap="round"><Rect x={4} y={12} width={3.2} height={8} rx={1} /><Rect x={10.4} y={7} width={3.2} height={13} rx={1} /><Rect x={16.8} y={4} width={3.2} height={16} rx={1} /></Svg>,
  squad: (a) => <Svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke={a ? colors.primary : '#A6B1A9'} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round"><Circle cx={9} cy={8.5} r={3.1} /><Path d="M3.5 19c0-3.2 2.5-5 5.5-5s5.5 1.8 5.5 5" /><Path d="M16 6.4a2.8 2.8 0 0 1 0 5.2M17.6 18.8c0-2.6-1-4-2.8-4.6" /></Svg>,
  profile: (a) => <Svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke={a ? colors.primary : '#A6B1A9'} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round"><Circle cx={12} cy={8} r={3.6} /><Path d="M5 20c0-4 3.2-6 7-6s7 2 7 6" /></Svg>,
}

const ORDER = ['index', 'spending', 'add', 'squad', 'profile']

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets()
  const activeName = state.routes[state.index]?.name
  // The add screen is a full-height keypad; hide the bar so it doesn't overlap.
  if (activeName === 'add') return null
  return (
    <View style={{ overflow: 'visible', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around',
      backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: '#EDF1EE',
      paddingHorizontal: 18, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 12),
      shadowColor: '#143C28', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.04, shadowRadius: 20 }}>
      {ORDER.map((name) => {
        const onPress = () => navigation.navigate(name)
        if (name === 'add') {
          return (
            <Pressable key={name} onPress={onPress} style={{ width: 54, height: 54, borderRadius: 27,
              backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: -22, ...shadow.fab }}>
              <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round"><Path d="M12 5v14M5 12h14" /></Svg>
            </Pressable>
          )
        }
        return (
          <Pressable key={name} onPress={onPress} style={{ alignItems: 'center', justifyContent: 'center', height: 40, flex: 1 }}>
            {ICONS[name](activeName === name)}
          </Pressable>
        )
      })}
    </View>
  )
}
