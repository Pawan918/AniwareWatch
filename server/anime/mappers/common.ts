// Pure formatting/derivation helpers shared by the card, detail and episode mappers.

import type { AnimeCard } from '#shared/anime'
import { GENRE_ACCENTS, KNOWN_GENRES } from '#shared/anime'
import type { AniMedia } from '../types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SEASON_ORDER: Record<string, number> = { WINTER: 0, SPRING: 1, SUMMER: 2, FALL: 3 }

function pickGenre(genres: string[]): string {
  return genres.find(g => KNOWN_GENRES.includes(g)) || genres[0] || 'Anime'
}

function accentFor(genre: string, color: string | null): string {
  return GENRE_ACCENTS[genre] || color || 'oklch(0.7 0.15 255)'
}

export function formatCount(n: number): string {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
  if (n >= 1e4) return Math.round(n / 1e3) + 'K'
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'
  return String(n)
}

export function stripHtml(s: string): string {
  return (s || '')
    .replace(/~!.*?!~/gs, 'Spoiler hidden. ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/[_*`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '...' : s
}

export function titleOf(m: AniMedia): string {
  return m.title?.english || m.title?.romaji || m.title?.native || 'Untitled'
}

export function relationLabel(relation: string | null | undefined): string {
  if (!relation) return 'Related'
  return relation
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
}

export function statusLabel(status: string | undefined | null): string | null {
  if (!status) return null
  switch (status) {
    case 'RELEASING': return 'Airing'
    case 'FINISHED': return 'Finished'
    case 'NOT_YET_RELEASED': return 'Upcoming'
    case 'CANCELLED': return 'Cancelled'
    case 'HIATUS': return 'Hiatus'
    default: return relationLabel(status)
  }
}

export function statusTone(status: string | undefined | null): AnimeCard['statusTone'] {
  switch (status) {
    case 'RELEASING': return 'airing'
    case 'FINISHED': return 'finished'
    case 'NOT_YET_RELEASED': return 'upcoming'
    case 'CANCELLED':
    case 'HIATUS':
      return 'paused'
    default:
      return 'unknown'
  }
}

export function airedEpisodes(m: AniMedia): number | null {
  // NOT_YET_RELEASED must stay 0 (not null): mapSyntheticEpisodes counts on it to
  // avoid fabricating episode stubs for unaired shows.
  if (m.status === 'NOT_YET_RELEASED') return 0
  if (m.status === 'RELEASING' && typeof m.nextAiringEpisode?.episode === 'number') {
    return Math.max(0, m.nextAiringEpisode.episode - 1)
  }
  if (m.status === 'FINISHED' && typeof m.episodes === 'number') return m.episodes
  return null
}

export function episodeProgress(m: AniMedia): string {
  // Unaired titles read as a plan, not progress — "0 aired / 12 planned" makes an
  // announcement look broken.
  if (m.status === 'NOT_YET_RELEASED') {
    return typeof m.episodes === 'number' ? `${m.episodes} planned` : 'Episodes TBA'
  }

  const planned = typeof m.episodes === 'number' ? m.episodes : null
  const aired = airedEpisodes(m)

  if (aired != null && planned != null) {
    if (m.status === 'FINISHED' && aired === planned) return `${planned} episodes`
    return `${aired} aired / ${planned} planned`
  }
  if (aired != null) return `${aired} aired`
  if (planned != null) return m.status === 'RELEASING' ? `${planned} planned` : `${planned} episodes`
  return 'Episodes TBA'
}

export function dateLabel(m: AniMedia): string {
  const year = m.startDate?.year ?? m.seasonYear ?? null
  const month = m.startDate?.month ?? null
  const day = m.startDate?.day ?? null
  if (!year) return ''
  if (month && day) return `${MONTHS[month - 1]} ${day}, ${year}`
  if (month) return `${MONTHS[month - 1]} ${year}`
  if (m.season) return `${relationLabel(m.season)} ${year}`
  return String(year)
}

export function dateSortKey(m: AniMedia): number {
  const year = m.startDate?.year ?? m.seasonYear ?? 9999
  const month = m.startDate?.month ?? (m.season ? (SEASON_ORDER[m.season] ?? 3) * 3 + 1 : 12)
  const day = m.startDate?.day ?? 1
  return year * 10000 + month * 100 + day
}

// ISO timestamp → "Apr 5, 2009", or "" when missing/invalid. Used for episode air
// dates and forum-post dates alike so the whole app formats dates identically.
export function formatDateLabel(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function metaStr(year: number | null, eps: number | null, studio: string): string {
  // core() defaults studio to '-'; drop the placeholder rather than render "2026 | -".
  return [year, eps ? `${eps} EP` : null, studio !== '-' ? studio : null].filter(Boolean).join(' | ')
}

export function seasonMeta(m: AniMedia): string {
  return [dateLabel(m), m.format, episodeProgress(m), statusLabel(m.status)]
    .filter(Boolean)
    .join(' | ')
}

export function mediaMeta(m: AniMedia): string {
  const counts = m.type === 'MANGA'
    ? [m.chapters ? `${m.chapters} chapters` : null, m.volumes ? `${m.volumes} volumes` : null]
    : [episodeProgress(m)]
  return [m.format, ...counts, statusLabel(m.status), m.averageScore ? `${m.averageScore}%` : null]
    .filter(Boolean)
    .join(' | ')
}

export function malUrlFor(type: string | null | undefined, idMal: number | null | undefined): string | null {
  if (!idMal) return null
  return `https://myanimelist.net/${type === 'MANGA' ? 'manga' : 'anime'}/${idMal}`
}

// The derived display fields every mapper needs (title, accent, score strings, …).
export function core(m: AniMedia) {
  const avg = m.averageScore ?? 0
  const mean = m.meanScore ?? avg
  const fav = m.favourites ?? 0
  const genres = m.genres || []
  const genre = pickGenre(genres)
  const color = m.coverImage?.color ?? null
  return {
    avg,
    mean,
    fav,
    genres,
    genre,
    color,
    title: titleOf(m),
    accent: accentFor(genre, color),
    studio: m.studios?.nodes?.[0]?.name || '-',
    criticsStr: avg + '%',
    audienceStr: (mean / 10).toFixed(1),
    favouritesStr: formatCount(fav),
    auW: mean + '%'
  }
}
