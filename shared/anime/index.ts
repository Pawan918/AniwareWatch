// Shared DTO shapes returned by the /api/anime endpoints.
// Scores are mapped honestly from AniList: critics = averageScore (0-100),
// audience = meanScore/10, favourites = real favourite count. Anything the API
// does not provide is dropped rather than invented.

export type AnimeSource = 'anilist' | 'fallback'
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

export interface AnimeSeason {
  id: number
  title: string
  native: string
  relation: string
  seasonYear: number | null
  season: string | null
  format: string | null
  episodes: number | null
  cover: string | null
  color: string | null
  status: string | null
  statusLabel: string
  episodeProgress: string
  metarank: number | null
  startDate: string
  year: number | null
  meta: string
}

export interface AnimeCard {
  id: number
  title: string
  native: string
  genre: string // primary genre (drives accent/badge)
  genres: string[] // used by the fallback genre filter
  criticsStr: string // "94%"
  audienceStr: string // "9.0"
  favouritesStr: string // "69K"
  metarank: number // averageScore, 0-100
  synopsis: string
  cover: string | null
  color: string | null // cover dominant colour (hex)
  accent: string // css colour used for the genre accent
  meta: string // "2009 · 64 EP · Bones"
  platsStr: string
  episodeCount: string
  episodeStatus: string | null
  statusTone: 'airing' | 'finished' | 'upcoming' | 'paused' | 'unknown'
}

// Response shape of GET /api/anime/list — a page of cards plus paging metadata.
// total/lastPage/hasNextPage come straight from AniList's pageInfo (which honours
// its 5000-entry depth cap), so the client never has to derive page bounds itself.
export interface AnimeListResponse {
  items: AnimeCard[]
  source: AnimeSource
  page: number
  perPage: number
  total: number
  lastPage: number
  hasNextPage: boolean
}

// Response shape of GET /api/anime/search — the echoed query plus matching cards.
// Reuses AnimeCard so the header dropdown renders the same cover/title/meta shape as
// the browse grid. Empty results (short/blank query or a failed AniList call) => [].
export interface AnimeSearchResponse {
  query: string
  results: AnimeCard[]
}

export interface CompareRow {
  id: number
  rank: number
  title: string
  genre: string
  accent: string
  criticsStr: string
  audienceStr: string
  auW: string
  favouritesStr: string
  favW: string
  metarank: number
  vlabel: string
  vcol: string
}

export interface AnimeCompareResponse {
  rows: CompareRow[]
  source: AnimeSource
}

export interface ScoreBucket {
  score: number // 10..100
  amount: number
  h: number // bar height %, normalised to the tallest bucket
  pct: number // share of total votes, 0-100 (always-visible label)
  color: string
}

export interface WatchPlatform {
  name: string
  mono: string // first-letter fallback when `icon` is null
  url: string | null
  icon: string | null // official service logo (AniList externalLinks.icon)
  color: string | null // brand colour (hex) behind the logo
}

export interface CastMember {
  id: number
  name: string
  role: string
  image: string | null // character photo (AniList characters.node.image.large)
  native: string | null // character name in native script
  description: string | null
  url: string | null
  gender: string | null
  age: string | null
  bloodType: string | null
  va: string | null // Japanese voice actor (seiyuu) full name, null if none
  vaImage: string | null // voice actor photo (AniList staff image)
  vaUrl: string | null
  favourites: number | null // character favourite count
  favouritesStr: string
}

// Per-episode data sourced from MyAnimeList via Jikan (AniList has no per-episode
// ratings). `score` is out of 5 and may be null for less-popular titles.
export interface EpisodeItem {
  number: number
  title: string
  score: number | null
  filler: boolean
  recap: boolean
  topRated: boolean // score >= EPISODE_TOP_RATED_MIN (absolute, so the badge never flickers)
  airedStr: string // "Apr 5, 2009" or "" when unknown
  url: string | null
}

// Episodes load separately from the detail (Jikan paginates 100/page). 'unavailable'
// covers no MAL mapping (idMal null) or a Jikan failure — the section then self-hides.
export type EpisodesSource = 'jikan' | 'unavailable'

export interface AnimeEpisodesResponse {
  episodes: EpisodeItem[]
  page: number
  hasNextPage: boolean
  source: EpisodesSource
}

export type AnimeWatchSource = 'megaplay' | 'unavailable'
export type WatchLanguage = 'sub' | 'dub'

export interface WatchEpisode {
  id: string
  number: number
  title: string
  url: string | null
}

export interface AnimeWatchResponse {
  source: AnimeWatchSource
  provider: string
  server: string
  title: string
  animeId: number | null
  providerAnimeId: string | null
  requestedEpisode: number
  selectedEpisode: WatchEpisode | null
  episodes: WatchEpisode[]
  language: WatchLanguage
  embedUrl: string | null
  message: string | null
}

export type EpisodeDetailSource = 'jikan' | 'unavailable'

export interface WatchEpisodeDetail {
  number: number
  malId: number
  url: string | null
  title: string
  titleJapanese: string | null
  titleRomanji: string | null
  duration: number | null
  durationLabel: string
  aired: string | null
  airedLabel: string
  filler: boolean
  recap: boolean
  synopsis: string | null
}

export interface WatchEpisodeDiscussion {
  id: number
  url: string
  title: string
  date: string | null
  dateLabel: string
  authorUsername: string | null
  authorUrl: string | null
  comments: number
  lastComment: {
    url: string | null
    authorUsername: string | null
    authorUrl: string | null
    date: string | null
    dateLabel: string
  } | null
}

export interface AnimeEpisodeDetailResponse {
  source: EpisodeDetailSource
  episode: WatchEpisodeDetail | null
  discussion: WatchEpisodeDiscussion | null
  message: string | null
}

// Shared cutoff so the server `topRated` flag and the client score colour agree.
export const EPISODE_TOP_RATED_MIN = 4.3

export interface RelatedItem {
  id: number
  title: string
  metarank: number | null
  cover: string | null
  color: string | null
}

export interface StaffCredit {
  name: string
  native: string | null
  role: string
  image: string | null
  url: string | null
  occupations: string[]
}

export interface SourceLink {
  id: number | null
  title: string
  relation: string
  type: 'ANIME' | 'MANGA' | 'OTHER'
  format: string | null
  status: string | null
  statusLabel: string
  chapters: number | null
  volumes: number | null
  metarank: number | null
  cover: string | null
  color: string | null
  url: string | null
  meta: string
}

export interface AnimeDetail {
  id: number
  idMal: number | null // MyAnimeList id; gates the (Jikan-sourced) episodes section
  title: string
  native: string
  genreTags: string[]
  meta: string
  metarank: number
  mrLabel: string
  critics: number // averageScore (rendered with a separate "%" glyph)
  crW: string
  audienceStr: string
  auW: string
  favouritesStr: string
  favW: string
  synopsis: string
  tags: string[]
  cover: string | null
  banner: string | null
  color: string | null
  streaming: WatchPlatform[]
  scoreDist: ScoreBucket[]
  scoreMean: number // mean user score (0-100), drives the distribution marker
  cast: CastMember[]
  related: RelatedItem[]
  relatedLabel: string
  status: string | null
  statusLabel: string
  statusTone: AnimeCard['statusTone']
  episodeCount: string
  siteUrl: string | null
  malUrl: string | null
  staff: StaffCredit[]
  sourceLinks: SourceLink[]
  seasons: AnimeSeason[]
}

export interface AnimeDetailResponse {
  detail: AnimeDetail | null
  source: AnimeSource
}

export type Verdict = 'Aligned' | 'Critics' | 'Fans'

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

// Genre accent colours (oklch). Genres outside this map fall back to the cover colour.
export const genreAccents: Record<string, string> = {
  Action: 'oklch(0.66 0.20 25)',
  'Sci-Fi': 'oklch(0.64 0.18 255)',
  Romance: 'oklch(0.66 0.20 350)',
  Comedy: 'oklch(0.74 0.16 70)',
  Fantasy: 'oklch(0.63 0.17 155)',
  'Slice of Life': 'oklch(0.74 0.12 130)',
  Horror: 'oklch(0.55 0.18 20)'
}

// The genres we recognise (single source of truth).
export const KNOWN_GENRES = Object.keys(genreAccents)
export const GENRE_CHIPS = ['All', ...KNOWN_GENRES] as const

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
