const sharp = require('sharp')
const path = require('path')

const CELL = 512
const CHAR_HEIGHT = 432 // crop just above the label band (gap starts at y=431)
const states = [
  { name: 'day1',          col: 0, row: 0 },
  { name: 'thriving',      col: 1, row: 0 },
  { name: 'good',          col: 2, row: 0 },
  { name: 'anxious',       col: 0, row: 1 },
  { name: 'critical',      col: 1, row: 1 },
  { name: 'goal-achieved', col: 2, row: 1 },
]

// Flood-fill from all edges to make background transparent.
// Only removes pixels reachable from the border that are near-white,
// so interior whites (sparkles, fur highlights) are preserved.
function removeBackground(data, width, height, threshold = 20) {
  const visited = new Uint8Array(width * height)
  const stack = []

  for (let x = 0; x < width; x++) {
    stack.push(x, 0)
    stack.push(x, height - 1)
  }
  for (let y = 1; y < height - 1; y++) {
    stack.push(0, y)
    stack.push(width - 1, y)
  }

  while (stack.length > 0) {
    const y = stack.pop()
    const x = stack.pop()
    const pi = y * width + x
    if (visited[pi]) continue
    visited[pi] = 1

    const i = pi * 4
    if (data[i] >= 255 - threshold && data[i + 1] >= 255 - threshold && data[i + 2] >= 255 - threshold) {
      data[i + 3] = 0
      if (x > 0)           stack.push(x - 1, y)
      if (x < width - 1)   stack.push(x + 1, y)
      if (y > 0)           stack.push(x, y - 1)
      if (y < height - 1)  stack.push(x, y + 1)
    }
  }
}

async function crop() {
  for (const state of states) {
    const left = state.col * CELL
    const top  = state.row * CELL

    const { data, info } = await sharp(path.resolve(__dirname, '../mockups/mascot.png'))
      .extract({ left, top, width: CELL, height: CHAR_HEIGHT })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })

    removeBackground(data, info.width, info.height)

    await sharp(Buffer.from(data), {
      raw: { width: CELL, height: CHAR_HEIGHT, channels: 4 },
    })
      .png()
      .toFile(path.resolve(__dirname, `../assets/momo/${state.name}.png`))

    console.log(`✓ ${state.name}.png`)
  }
}

crop().catch(console.error)
