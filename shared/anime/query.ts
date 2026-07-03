// Query normalisation shared by client and server, so the two can never drift on
// defaults, clamping or accepted values.

import type { WatchLanguage } from './types'

export type SortDir = 'desc' | 'asc'

export interface AnimeListQuery {
  genre?: string
  page?: number
  dir?: SortDir
}

// Single source of truth for list-query defaults + normalisation, shared by the client
// store, the API service, and the server route handler so the three can never drift.
export const LIST_QUERY_DEFAULTS = { genre: 'All', page: 1, dir: 'desc' as SortDir }

export interface NormalizedListQuery {
  genre: string
  page: number
  dir: SortDir
}

export function normalizeListQuery(query: AnimeListQuery = {}): NormalizedListQuery {
  const page = Number.parseInt(String(query.page ?? ''), 10)
  return {
    genre: query.genre || LIST_QUERY_DEFAULTS.genre,
    page: Number.isFinite(page) && page > 0 ? page : LIST_QUERY_DEFAULTS.page,
    dir: query.dir === 'asc' ? 'asc' : 'desc'
  }
}

// Upper bound for watch episode numbers (matches AniList's 5000-entry depth cap —
// the same limit ANILIST_MAX_RESULTS in constants.ts encodes for list pagination;
// also keeps the synthesised episode list bounded for never-ending shows).
export const WATCH_EPISODE_MAX = 5000

// ?episode= from a URL → a safe integer in [1, WATCH_EPISODE_MAX]. Garbage becomes 1.
export function clampEpisodeNumber(value: unknown): number {
  return Math.min(WATCH_EPISODE_MAX, Math.max(1, Math.floor(Number(value) || 1)))
}

// ?language= from a URL → 'sub' | 'dub'. Anything that isn't 'dub' means 'sub'.
export function normalizeWatchLanguage(value: unknown): WatchLanguage {
  return typeof value === 'string' && value.trim().toLowerCase() === 'dub' ? 'dub' : 'sub'
}
