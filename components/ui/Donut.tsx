import React from 'react'
import { View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

export function Donut({ size, thickness, segments, children }:
  { size: number; thickness: number; segments: { value: number; color: string }[]; children?: React.ReactNode }) {
  const r = (size - thickness) / 2
  const circ = 2 * Math.PI * r
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  const hole = size - thickness * 2 // center content must stay inside the ring
  let acc = 0
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {segments.map((seg, i) => {
          const dash = (seg.value / total) * circ
          const offset = -acc
          acc += dash
          return (
            <Circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={seg.color}
              strokeWidth={thickness} strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={offset}
              rotation="-90" origin={`${size / 2}, ${size / 2}`} />
          )
        })}
      </Svg>
      <View style={{ width: hole, alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </View>
    </View>
  )
}
