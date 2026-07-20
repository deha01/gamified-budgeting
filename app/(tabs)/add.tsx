import React, { useState } from 'react'
import { View, Text, Pressable } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAddTransaction } from '../../hooks/useAddTransaction'
import { colors, font, radius, shadow } from '../../lib/theme'

const CHIPS = [
  { key: 'GROCERIES', label: 'Groceries' }, { key: 'FOOD_AND_DRINK', label: 'Dining' },
  { key: 'TRANSPORTATION', label: 'Transport' }, { key: 'GENERAL_MERCHANDISE', label: 'Shopping' },
  { key: 'ENTERTAINMENT', label: 'Fun' }, { key: 'OTHER', label: 'More +' },
]
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫']

export default function AddScreen() {
  const insets = useSafeAreaInsets()
  const { submit, submitting } = useAddTransaction()
  const [raw, setRaw] = useState('')
  const [cat, setCat] = useState('GROCERIES')
  const [income, setIncome] = useState(false)

  const amount = parseFloat(raw || '0')
  const press = (k: string) => {
    if (k === '⌫') return setRaw(r => r.slice(0, -1))
    if (k === '.' && raw.includes('.')) return
    if (raw.includes('.') && raw.split('.')[1]?.length >= 2) return
    setRaw(r => (r + k).replace(/^0+(?=\d)/, ''))
  }
  const onSave = async () => {
    if (!(amount > 0)) return  // also rejects NaN (e.g. raw === '.')
    await submit({ amount, categoryKey: cat, isIncome: income })
    // Tab screens stay mounted, so clear the form or the amount lingers on
    // the next visit. (Cancel intentionally keeps the draft.)
    setRaw('')
    setCat('GROCERIES')
    setIncome(false)
    router.replace('/(tabs)/')
  }
  const [dollars, cents] = (raw || '0').split('.')

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Pressable onPress={() => router.back()}><Text style={{ fontFamily: font.bodyBold, fontSize: 15, color: colors.muted }}>Cancel</Text></Pressable>
        <Text style={{ fontFamily: font.heading, fontSize: 17, color: colors.ink }}>New transaction</Text>
        <Text style={{ opacity: 0, fontSize: 15 }}>Cancel</Text>
      </View>

      <View style={{ flexDirection: 'row', backgroundColor: '#E7EFE9', borderRadius: 14, padding: 4, marginVertical: 8 }}>
        {[['Expense', false], ['Income', true]].map(([label, val]) => {
          const active = income === val
          return (
            <Pressable key={label as string} onPress={() => setIncome(val as boolean)}
              style={{ flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 11,
                backgroundColor: active ? colors.surface : 'transparent', ...(active ? shadow.pill : {}) }}>
              <Text style={{ fontFamily: active ? font.bodyXBold : font.bodyBold, fontSize: 14, color: active ? colors.ink : colors.muted }}>{label as string}</Text>
            </Pressable>
          )
        })}
      </View>

      <View style={{ alignItems: 'center', paddingVertical: 18 }}>
        <Text style={{ fontFamily: font.headingMed, fontSize: 54, color: colors.ink }}>
          ${dollars || '0'}<Text style={{ color: colors.faint }}>.{(cents ?? '').padEnd(2, '0').slice(0, 2)}</Text>
        </Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 12 }}>
        {CHIPS.map((c) => {
          const active = cat === c.key
          return (
            <Pressable key={c.key} onPress={() => setCat(c.key)}
              style={{ width: '31.5%', alignItems: 'center', paddingVertical: 11, borderRadius: radius.chip,
                backgroundColor: active ? colors.cat.green : colors.surface, ...(active ? {} : shadow.pill) }}>
              <Text style={{ fontFamily: active ? font.bodyXBold : font.bodyBold, fontSize: 13, color: active ? '#fff' : '#5b6b62' }}>{c.label}</Text>
            </Pressable>
          )
        })}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 'auto' }}>
        {KEYS.map((k) => (
          <Pressable key={k} onPress={() => press(k)} style={{ width: '33.33%', alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ fontFamily: font.headingMed, fontSize: k === '⌫' ? 18 : 23, color: k === '⌫' ? colors.muted : colors.ink }}>{k}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={onSave} disabled={submitting || !(amount > 0)}
        style={{ backgroundColor: colors.primary, borderRadius: 18, paddingVertical: 16, alignItems: 'center',
          marginBottom: Math.max(insets.bottom, 16), opacity: amount > 0 ? 1 : 0.5, ...shadow.fab }}>
        <Text style={{ fontFamily: font.heading, fontSize: 17, color: '#fff' }}>{submitting ? 'Adding…' : 'Add transaction'}</Text>
      </Pressable>
    </View>
  )
}
