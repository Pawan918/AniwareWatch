// Shared DTO shapes returned by the /api/anime endpoints.
// Scores are mapped honestly from AniList: critics = averageScore (0-100),
// audience = meanScore/10, favourites = real favourite count. Anything the API
// does not provide is dropped rather than invented.

export type AnimeSource = 'anilist' | 'fallback'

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

// Episodes load separately from the detail (Jikan paginates 100/page). 'synthetic'
// covers titles Jikan has no episode list for (movies, single-ep OVAs return an empty
// list) — entries are derived from AniList counts, so scores are null. 'unavailable'
// covers no MAL mapping (idMal null) or an unsynthesizable failure.
export type EpisodesSource = 'jikan' | 'synthetic' | 'unavailable'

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
