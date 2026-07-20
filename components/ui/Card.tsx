import React from 'react'
import { View, ViewStyle, StyleProp } from 'react-native'
import { card } from '../../lib/theme'

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[card.base, style]}>{children}</View>
}
