import { Mood } from './database.types'
import { ImageSourcePropType } from 'react-native'

export const momoAssets: Record<Mood | 'day1' | 'goal-achieved', ImageSourcePropType> = {
  'day1':          require('../assets/momo/day1.png'),
  'thriving':      require('../assets/momo/thriving.png'),
  'good':          require('../assets/momo/good.png'),
  'neutral':       require('../assets/momo/good.png'),
  'anxious':       require('../assets/momo/anxious.png'),
  'critical':      require('../assets/momo/critical.png'),
  'goal-achieved': require('../assets/momo/goal-achieved.png'),
}

export const momoStatusLabel: Record<Mood, string> = {
  thriving: 'Momo is thriving!',
  good:     'Momo is doing well',
  neutral:  'Momo is hanging in there',
  anxious:  'Momo is worried',
  critical: 'Momo needs help!',
}

export function getMomoAsset(mood: Mood, isEndOfMonth = false): ImageSourcePropType {
  if (isEndOfMonth) return momoAssets['goal-achieved']
  return momoAssets[mood]
}
