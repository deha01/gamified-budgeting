import { StyleSheet } from 'react-native'

export const colors = {
  bg:         '#F2F7F3',
  surface:    '#FFFFFF',
  ink:        '#152019',
  inkSoft:    '#6b7a70',
  muted:      '#9aa49d',
  faint:      '#b6c0b9',
  primary:    '#0E9E6E',
  primaryDark:'#0b7d57',
  line:       '#F0F4F1',
  trackBg:    '#EAF2EC',
  coin:       '#F5C84B',
  coinRing:   '#E0A92E',
  flame:      '#FF7A45',
  danger:     '#E2553B',
  scene1:     '#D9F2E4',
  scene2:     '#BCEBD2',
  scene3:     '#A7E6C6',
  cat: {
    green:  '#34D399',
    amber:  '#FBBF24',
    blue:   '#60A5FA',
    pink:   '#F472B6',
    violet: '#A78BFA',
    slate:  '#94A3B8',
  },
  white:      '#FFFFFF',
} as const

export const gradients = {
  primary: ['#34D399', '#0E9E6E'] as [string, string],
  scene:   ['#D9F2E4', '#BCEBD2', '#A7E6C6'] as [string, string, string],
} as const

export const radius = { card: 24, scene: 30, tile: 20, pill: 999, chip: 15 } as const

export const shadow = {
  card:   { shadowColor: '#143C28', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.06, shadowRadius: 14, elevation: 3 },
  pill:   { shadowColor: '#143C28', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  fab:    { shadowColor: '#0E9E6E', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.40, shadowRadius: 14, elevation: 8 },
} as const

export const font = {
  heading:    'Fredoka_600SemiBold',
  headingMed: 'Fredoka_500Medium',
  body:       'Nunito_600SemiBold',
  bodyBold:   'Nunito_700Bold',
  bodyXBold:  'Nunito_800ExtraBold',
} as const

export const card = StyleSheet.create({
  base: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, ...shadow.card },
})

export const text = StyleSheet.create({
  heading: { fontFamily: font.heading, color: colors.ink },
  label:   { fontFamily: font.bodyBold, fontSize: 12, letterSpacing: 0.6, color: colors.muted, textTransform: 'uppercase' },
  body:    { fontFamily: font.body, fontSize: 13, color: colors.ink },
})
