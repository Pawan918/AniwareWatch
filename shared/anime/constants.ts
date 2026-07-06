// Shared palette, genre and threshold constants — used by both the server mappers
// (which bake colours/labels into the DTOs) and client components/composables.

import type { Verdict } from './types'

// Verdict palette/labels — shared by the server mapper and the compare legend.
export const VERDICT_COLORS: Record<Verdict, string> = {
  Aligned: 'oklch(0.80 0.16 150)',
  Critics: 'oklch(0.82 0.15 200)',
  Fans: 'oklch(0.74 0.20 350)'
}
export const VERDICT_LABELS: Record<Verdict, string> = {
  Aligned: 'Aligned',
  Critics: 'Critics favor',
  Fans: 'Fans favor'
}

// The three metric colours (critics / audience / fans) used in :style bindings
// and RatingBar props, where a Tailwind class can't reach. Mirror the
// am-magenta2 / am-cyan / am-green tokens in tailwind.config.js.
export const SCORE_COLORS = {
  critics: 'oklch(0.78 0.18 350)',
  audience: 'oklch(0.86 0.16 200)',
  fans: 'oklch(0.88 0.19 135)'
} as const

// Genre accent colours (oklch). Keys MUST match AniList's exact genre strings
// (e.g. 'Sci-Fi', 'Slice of Life', 'Mahou Shoujo') — the chip label is passed
// straight to the list query as the `genre` filter. This is the single source of
// truth for the chip row (GENRE_CHIPS) and the card genre badge (pickGenre);
// genres outside this map fall back to the cover colour. Hues are spread around
// the wheel so adjacent chips stay visually distinct.
export const GENRE_ACCENTS: Record<string, string> = {
  Action: 'oklch(0.66 0.20 25)',
  'Sci-Fi': 'oklch(0.64 0.18 255)',
  Romance: 'oklch(0.66 0.20 350)',
  Comedy: 'oklch(0.74 0.16 70)',
  Fantasy: 'oklch(0.63 0.17 155)',
  'Slice of Life': 'oklch(0.74 0.12 130)',
  Horror: 'oklch(0.55 0.18 20)',
  Adventure: 'oklch(0.70 0.16 48)',
  Drama: 'oklch(0.62 0.16 304)',
  Mystery: 'oklch(0.54 0.13 270)',
  Supernatural: 'oklch(0.68 0.14 190)',
  Psychological: 'oklch(0.57 0.16 287)',
  Mecha: 'oklch(0.66 0.14 232)',
  Sports: 'oklch(0.71 0.19 112)',
  Music: 'oklch(0.80 0.16 90)',
  Thriller: 'oklch(0.50 0.16 8)',
  Ecchi: 'oklch(0.67 0.20 321)',
  'Mahou Shoujo': 'oklch(0.77 0.15 338)'
}

// The genres we recognise (single source of truth).
export const KNOWN_GENRES = Object.keys(GENRE_ACCENTS)
export const GENRE_CHIPS = ['All', ...KNOWN_GENRES] as const

// Shared cutoff so the server `topRated` flag and the client score colour agree.
export const EPISODE_TOP_RATED_MIN = 4.3

// AniList refuses to serve list entries past its 5000-result depth cap (see also
// WATCH_EPISODE_MAX in query.ts). The server clamps total/lastPage to it, and the
// client renders a capped total as "5,000+" via formatResultCount below.
export const ANILIST_MAX_RESULTS = 5000

// Result-count label shared by the list header and Pagination, so the two can never
// disagree on how a capped total is presented.
export function formatResultCount(total: number): string {
  return total >= ANILIST_MAX_RESULTS
    ? `${ANILIST_MAX_RESULTS.toLocaleString('en-US')}+`
    : total.toLocaleString('en-US')
}

// Declarative threshold lookup: returns the value of the first band whose `min` is <= n.
// Bands must be ordered high → low. Each call site supplies its OWN bands — the score
// schemes differ on purpose (ring 85/70, distribution 80/60, badge 85, label 85/70/50),
// so this shares the mechanism without unifying the numbers.
export interface Band<T> {
  min: number
  value: T
}

export function bandValue<T>(n: number, bands: Band<T>[], fallback: T): T {
  for (const band of bands) if (n >= band.min) return band.value
  return fallback
}
