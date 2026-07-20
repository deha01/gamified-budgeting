import React from 'react'
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native'
import { colors, font, radius, shadow } from '../../lib/theme'

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: 'primary' | 'outline' | 'danger'
  style?: ViewStyle
  disabled?: boolean
}

export function Button({ label, onPress, variant = 'primary', style, disabled }: ButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.base, styles[variant], disabled && styles.disabled, style]}
    >
      <Text style={[styles.label, variant === 'outline' ? styles.labelDark : styles.labelLight]}>
        {label}
      </Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.tile,
    paddingVertical: 16,
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  primary: { backgroundColor: colors.primary, ...shadow.fab },
  outline: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.primary },
  danger:  { backgroundColor: colors.danger, ...shadow.card },
  disabled: { opacity: 0.5 },
  label: {
    fontFamily: font.heading,
    fontSize: 17,
  },
  labelLight: { color: colors.white },
  labelDark:  { color: colors.primary },
})
