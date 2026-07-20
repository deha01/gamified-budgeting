// Local-calendar date as YYYY-MM-DD. Avoids toISOString(), which converts to
// UTC and yields the wrong day (or month boundary) for users east of UTC.
export function localISODate(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function localMonthStart(d: Date = new Date(), monthOffset = 0): string {
  return localISODate(new Date(d.getFullYear(), d.getMonth() + monthOffset, 1))
}
