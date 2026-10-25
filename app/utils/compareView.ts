import type { CompareRow } from '#shared/anime'
import { VERDICT_COLORS } from '#shared/anime'

// Divergence-view math shared by the compare page and its row component.
// The plot maps scores onto a 75–100 axis: scale(v) = (v − 75) / 25 × 100,
// clamped so sub-75 outliers pin to the left edge instead of escaping the cell.

export function scaleScore(v: number): number {
  return Math.max(0, Math.min(100, ((v - 75) / 25) * 100))
}

// ±2 is "aligned" (the design's threshold); beyond that the gap belongs to
// whoever scores higher — positive delta = audience (fans), negative = critics.
export function verdictColorFor(delta: number): string {
  if (Math.abs(delta) <= 2) return VERDICT_COLORS.Aligned
  return delta > 0 ? VERDICT_COLORS.Fans : VERDICT_COLORS.Critics
}

export function gapLabelFor(delta: number): string {
  if (delta === 0) return '±0'
  if (delta > 2) return `+${delta} FANS`
  if (delta < -2) return `−${Math.abs(delta)} CRITICS`
  return delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`
}

export type CompareSortKey = 'top' | 'gaps' | 'fans'

export function sortCompareRows(rows: CompareRow[], key: CompareSortKey): CompareRow[] {
  const sorted = [...rows]
  if (key === 'gaps') sorted.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  else if (key === 'fans') sorted.sort((a, b) => b.audience - a.audience)
  else sorted.sort((a, b) => b.metarank - a.metarank)
  return sorted
}
