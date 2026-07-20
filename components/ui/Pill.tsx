import React from 'react'
import { View, ViewStyle, StyleProp } from 'react-native'
import { colors, radius, shadow } from '../../lib/theme'

export function Pill({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface,
      borderRadius: radius.pill, paddingVertical: 7, paddingHorizontal: 11, ...shadow.pill }, style]}>
      {children}
    </View>
  )
}
