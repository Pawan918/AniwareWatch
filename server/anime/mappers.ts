import type {
  AnimeCard, AnimeDetail, AnimeSeason, Band, CastMember, CompareRow, EpisodeItem,
  RelatedItem, ScoreBucket, SourceLink, StaffCredit, Verdict, WatchPlatform
} from '#shared/anime'
import { bandValue, EPISODE_TOP_RATED_MIN, genreAccents, KNOWN_GENRES, SCORE_COLORS, VERDICT_COLORS, VERDICT_LABELS } from '#shared/anime'
import type { AniMedia } from './types'
import type { JikanEpisode } from './jikan'

type RelationEdge = NonNullable<NonNullable<AniMedia['relations']>['edges']>[number]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SEASON_ORDER: Record<string, number> = { WINTER: 0, SPRING: 1, SUMMER: 2, FALL: 3 }

function pickGenre(genres: string[]): string {
  return genres.find(g => KNOWN_GENRES.includes(g)) || genres[0] || 'Anime'
}

function accentFor(genre: string, color: string | null): string {
  return genreAccents[genre] || color || 'oklch(0.7 0.15 255)'
}

function formatCount(n: number): string {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
  if (n >= 1e4) return Math.round(n / 1e3) + 'K'
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'
  return String(n)
}

function stripHtml(s: string): string {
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

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '...' : s
}

function titleOf(m: AniMedia): string {
  return m.title?.english || m.title?.romaji || m.title?.native || 'Untitled'
}

function relationLabel(relation: string | null | undefined): string {
  if (!relation) return 'Related'
  return relation
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
}

function statusLabel(status: string | undefined | null): string | null {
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

function statusTone(status: string | undefined | null): AnimeCard['statusTone'] {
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

function airedEpisodes(m: AniMedia): number | null {
  if (m.status === 'NOT_YET_RELEASED') return 0
  if (m.status === 'RELEASING' && typeof m.nextAiringEpisode?.episode === 'number') {
    return Math.max(0, m.nextAiringEpisode.episode - 1)
  }
  if (m.status === 'FINISHED' && typeof m.episodes === 'number') return m.episodes
  return null
}

function episodeProgress(m: AniMedia): string {
  const planned = typeof m.episodes === 'number' ? m.episodes : null
  const aired = airedEpisodes(m)

  if (aired != null && planned != null) {
    if (m.status === 'FINISHED' && aired === planned) return `${planned} episodes`
    return `${aired} aired / ${planned} planned`
  }
  if (aired != null) return `${aired} aired`
  if (planned != null) return m.status === 'RELEASING' || m.status === 'NOT_YET_RELEASED'
    ? `${planned} planned`
    : `${planned} episodes`
  return 'Episodes TBA'
}

function dateLabel(m: AniMedia): string {
  const year = m.startDate?.year ?? m.seasonYear ?? null
  const month = m.startDate?.month ?? null
  const day = m.startDate?.day ?? null
  if (!year) return ''
  if (month && day) return `${MONTHS[month - 1]} ${day}, ${year}`
  if (month) return `${MONTHS[month - 1]} ${year}`
  if (m.season) return `${relationLabel(m.season)} ${year}`
  return String(year)
}

function dateSortKey(m: AniMedia): number {
  const year = m.startDate?.year ?? m.seasonYear ?? 9999
  const month = m.startDate?.month ?? (m.season ? (SEASON_ORDER[m.season] ?? 3) * 3 + 1 : 12)
  const day = m.startDate?.day ?? 1
  return year * 10000 + month * 100 + day
}

function metaStr(year: number | null, eps: number | null, studio: string): string {
  return [year, eps ? `${eps} EP` : null, studio].filter(Boolean).join(' | ')
}

function seasonMeta(m: AniMedia): string {
  return [dateLabel(m), m.format, episodeProgress(m), statusLabel(m.status)]
    .filter(Boolean)
    .join(' | ')
}

function mediaMeta(m: AniMedia): string {
  const counts = m.type === 'MANGA'
    ? [m.chapters ? `${m.chapters} chapters` : null, m.volumes ? `${m.volumes} volumes` : null]
    : [episodeProgress(m)]
  return [m.format, ...counts, statusLabel(m.status), m.averageScore ? `${m.averageScore}%` : null]
    .filter(Boolean)
    .join(' | ')
}

function malUrlFor(type: string | null | undefined, idMal: number | null | undefined): string | null {
  if (!idMal) return null
  return `https://myanimelist.net/${type === 'MANGA' ? 'manga' : 'anime'}/${idMal}`
}

// MetaRank label thresholds (85 / 70 / 50).
const MR_LABEL_BANDS: Band<string>[] = [
  { min: 85, value: 'Universal acclaim' },
  { min: 70, value: 'Generally favorable' },
  { min: 50, value: 'Mixed reception' }
]
function mrLabel(avg: number): string {
  return bandValue(avg, MR_LABEL_BANDS, 'Underrated')
}

function verdictOf(avg: number, mean: number): Verdict {
  const diff = mean - avg
  if (diff >= 1) return 'Fans'
  if (diff <= -1) return 'Critics'
  return 'Aligned'
}

function core(m: AniMedia) {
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

export function mapCard(m: AniMedia): AnimeCard {
  const c = core(m)
  const streaming = [...new Set((m.externalLinks || []).filter(l => l.type === 'STREAMING').map(l => l.site))]
  return {
    id: m.id,
    title: c.title,
    native: m.title?.native || '',
    genre: c.genre,
    genres: c.genres,
    criticsStr: c.criticsStr,
    audienceStr: c.audienceStr,
    favouritesStr: c.favouritesStr,
    metarank: c.avg,
    synopsis: truncate(stripHtml(m.description || ''), 150),
    cover: m.coverImage?.extraLarge || m.coverImage?.large || null,
    color: c.color,
    accent: c.accent,
    meta: metaStr(m.seasonYear ?? null, m.episodes ?? null, c.studio),
    platsStr: streaming.slice(0, 3).join(' | '),
    episodeCount: episodeProgress(m),
    episodeStatus: statusLabel(m.status ?? null),
    statusTone: statusTone(m.status ?? null)
  }
}

export function mapCompare(list: AniMedia[]): CompareRow[] {
  const maxFav = Math.max(1, ...list.map(m => m.favourites ?? 0))
  return list.map((m, i) => {
    const c = core(m)
    const verdict = verdictOf(c.avg, c.mean)
    return {
      id: m.id,
      rank: i + 1,
      title: c.title,
      genre: c.genre,
      accent: c.accent,
      criticsStr: c.criticsStr,
      audienceStr: c.audienceStr,
      auW: c.auW,
      favouritesStr: c.favouritesStr,
      favW: Math.round((c.fav / maxFav) * 100) + '%',
      metarank: c.avg,
      vlabel: VERDICT_LABELS[verdict],
      vcol: VERDICT_COLORS[verdict]
    }
  })
}

// Score-distribution bars use a different threshold (80 / 60) than the ring/badge (85 / 70).
const SCORE_DIST_COLOR_BANDS: Band<string>[] = [
  { min: 80, value: SCORE_COLORS.fans },
  { min: 60, value: SCORE_COLORS.audience }
]
function mapScoreDist(stats?: AniMedia['stats']): ScoreBucket[] {
  const dist = [...(stats?.scoreDistribution || [])]
  const max = Math.max(1, ...dist.map(d => d.amount))
  const total = dist.reduce((s, d) => s + d.amount, 0) || 1
  return dist
    .sort((a, b) => a.score - b.score)
    .map(d => ({
      score: d.score,
      amount: d.amount,
      h: Math.max(6, Math.round((d.amount / max) * 100)),
      pct: Math.round((d.amount / total) * 100),
      color: bandValue(d.score, SCORE_DIST_COLOR_BANDS, SCORE_COLORS.critics)
    }))
}

function mapPlatforms(m: AniMedia): WatchPlatform[] {
  const seen = new Set<string>()
  const out: WatchPlatform[] = []
  for (const l of (m.externalLinks || [])) {
    if (l.type !== 'STREAMING' || seen.has(l.site)) continue
    seen.add(l.site)
    out.push({
      name: l.site,
      mono: l.site.charAt(0).toUpperCase(),
      url: l.url || null,
      icon: l.icon ?? null,
      color: l.color ?? null
    })
  }
  return out.slice(0, 6)
}

function roleLabel(role: string | undefined | null): string {
  if (role === 'MAIN') return 'Main'
  if (role === 'SUPPORTING') return 'Supporting'
  if (role === 'BACKGROUND') return 'Background'
  return relationLabel(role)
}

function mapCast(m: AniMedia): CastMember[] {
  return (m.characters?.edges || [])
    .filter(e => e.node?.name?.full)
    .map(e => {
      const favourites = e.node.favourites ?? null
      return {
        id: e.node.id,
        name: e.node.name.full,
        role: roleLabel(e.role),
        image: e.node.image?.large ?? null,
        native: e.node.name.native ?? null,
        description: e.node.description ? truncate(stripHtml(e.node.description), 260) : null,
        url: e.node.siteUrl ?? null,
        gender: e.node.gender ?? null,
        age: e.node.age ?? null,
        bloodType: e.node.bloodType ?? null,
        va: e.voiceActors?.[0]?.name.full ?? null,
        vaImage: e.voiceActors?.[0]?.image?.large ?? null,
        vaUrl: e.voiceActors?.[0]?.siteUrl ?? null,
        favourites,
        favouritesStr: favourites == null ? 'N/A' : formatCount(favourites)
      }
    })
}

function fmtAired(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

// Jikan episode (MyAnimeList) -> EpisodeItem. score is out of 5 and frequently null
// for less-popular titles, so it stays nullable and renders as "-".
export function mapEpisode(e: JikanEpisode): EpisodeItem {
  const score = typeof e.score === 'number' ? e.score : null
  return {
    number: e.mal_id,
    title: e.title || `Episode ${e.mal_id}`,
    score,
    filler: !!e.filler,
    recap: !!e.recap,
    topRated: score != null && score >= EPISODE_TOP_RATED_MIN,
    airedStr: fmtAired(e.aired ?? null),
    url: e.url || null
  }
}

function mapRelated(m: AniMedia): RelatedItem[] {
  return (m.recommendations?.nodes || [])
    .map(n => n.mediaRecommendation)
    .filter((r): r is AniMedia => !!r)
    .slice(0, 24)
    .map(r => ({
      id: r.id,
      title: titleOf(r),
      metarank: r.averageScore ?? null,
      cover: r.coverImage?.large || null,
      color: r.coverImage?.color ?? null
    }))
}

function makeSeason(m: AniMedia, relation: string): AnimeSeason {
  return {
    id: m.id,
    title: titleOf(m),
    native: m.title?.native || '',
    relation,
    seasonYear: m.seasonYear ?? null,
    season: m.season ?? null,
    format: m.format ?? null,
    episodes: m.episodes ?? null,
    cover: m.coverImage?.large || null,
    color: m.coverImage?.color || null,
    status: statusLabel(m.status ?? null),
    statusLabel: statusLabel(m.status ?? null) || 'Unknown',
    episodeProgress: episodeProgress(m),
    metarank: m.averageScore ?? null,
    startDate: dateLabel(m),
    year: m.startDate?.year ?? m.seasonYear ?? null,
    meta: seasonMeta(m)
  }
}

// Character = shared crossover cameos (e.g. DBZ on One Piece); Other = too vague to surface as a season.
const SEASON_RELATION_EXCLUDE = new Set(['CHARACTER', 'OTHER'])

function mapSeasons(m: AniMedia): AnimeSeason[] {
  const relatedAnime = (m.relations?.edges || [])
    .filter((edge): edge is RelationEdge & { node: AniMedia } =>
      !!edge.node && edge.node.type === 'ANIME' && !SEASON_RELATION_EXCLUDE.has(edge.relationType))

  if (!relatedAnime.length) return []

  const byId = new Map<number, AnimeSeason>()
  byId.set(m.id, makeSeason(m, 'Current'))
  for (const edge of relatedAnime) {
    byId.set(edge.node.id, makeSeason(edge.node, relationLabel(edge.relationType)))
  }

  return [...byId.values()].sort((a, b) => {
    const sourceA = a.id === m.id ? m : relatedAnime.find(e => e.node.id === a.id)?.node
    const sourceB = b.id === m.id ? m : relatedAnime.find(e => e.node.id === b.id)?.node
    const dateDiff = dateSortKey(sourceA || m) - dateSortKey(sourceB || m)
    return dateDiff || a.title.localeCompare(b.title)
  })
}

function staffPriority(role: string): number {
  const ordered = [
    /original creator/i,
    /creator/i,
    /director/i,
    /series composition/i,
    /script/i,
    /original character design/i,
    /character design/i,
    /music/i
  ]
  const index = ordered.findIndex(pattern => pattern.test(role))
  return index === -1 ? ordered.length : index
}

function mapStaff(m: AniMedia): StaffCredit[] {
  const seen = new Set<string>()
  return (m.staff?.edges || [])
    .filter(edge => edge.node?.name?.full)
    .sort((a, b) => staffPriority(a.role) - staffPriority(b.role))
    .filter(edge => {
      const key = `${edge.node.name.full}:${edge.role}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, 8)
    .map(edge => ({
      name: edge.node.name.full,
      native: edge.node.name.native ?? null,
      role: edge.role,
      image: edge.node.image?.large ?? null,
      url: edge.node.siteUrl ?? null,
      occupations: edge.node.primaryOccupations || []
    }))
}

function mapSourceLinks(m: AniMedia): SourceLink[] {
  const seen = new Set<number>()
  return (m.relations?.edges || [])
    .filter((edge): edge is RelationEdge & { node: AniMedia } => {
      if (!edge.node || seen.has(edge.node.id)) return false
      const isSource = edge.relationType === 'SOURCE' || edge.relationType === 'ADAPTATION'
      const isManga = edge.node.type === 'MANGA'
      if (!isSource && !isManga) return false
      seen.add(edge.node.id)
      return true
    })
    .map(edge => {
      const type = edge.node.type === 'ANIME' || edge.node.type === 'MANGA' ? edge.node.type : 'OTHER'
      return {
        id: edge.node.id ?? null,
        title: titleOf(edge.node),
        relation: relationLabel(edge.relationType),
        type,
        format: edge.node.format ?? null,
        status: statusLabel(edge.node.status ?? null),
        statusLabel: statusLabel(edge.node.status ?? null) || 'Unknown',
        chapters: edge.node.chapters ?? null,
        volumes: edge.node.volumes ?? null,
        metarank: edge.node.averageScore ?? null,
        cover: edge.node.coverImage?.large || null,
        color: edge.node.coverImage?.color || null,
        url: edge.node.siteUrl || malUrlFor(edge.node.type, edge.node.idMal),
        meta: mediaMeta(edge.node)
      }
    })
}

export function mapDetail(m: AniMedia): AnimeDetail {
  const c = core(m)
  const tags = (m.tags || [])
    .filter(t => !t.isGeneralSpoiler)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 6)
    .map(t => t.name)
  const animeStatus = statusLabel(m.status ?? null)
  return {
    id: m.id,
    idMal: m.idMal ?? null,
    title: c.title,
    native: m.title?.native || '',
    genreTags: c.genres.slice(0, 3),
    meta: [metaStr(m.seasonYear ?? null, m.episodes ?? null, c.studio) + (m.format ? ` | ${m.format}` : ''), animeStatus]
      .filter(Boolean)
      .join(' | '),
    metarank: c.avg,
    mrLabel: mrLabel(c.avg),
    critics: c.avg,
    crW: c.criticsStr,
    audienceStr: c.audienceStr,
    auW: c.auW,
    favouritesStr: c.favouritesStr,
    favW: Math.min(100, Math.round((c.fav / 250000) * 100)) + '%',
    synopsis: stripHtml(m.description || 'No synopsis available.'),
    tags,
    cover: m.coverImage?.extraLarge || m.coverImage?.large || null,
    banner: m.bannerImage || null,
    color: c.color,
    streaming: mapPlatforms(m),
    scoreDist: mapScoreDist(m.stats),
    scoreMean: c.mean,
    cast: mapCast(m),
    related: mapRelated(m),
    relatedLabel: c.genre,
    status: animeStatus,
    statusLabel: animeStatus || 'Unknown',
    statusTone: statusTone(m.status ?? null),
    episodeCount: episodeProgress(m),
    siteUrl: m.siteUrl ?? null,
    malUrl: malUrlFor('ANIME', m.idMal),
    staff: mapStaff(m),
    sourceLinks: mapSourceLinks(m),
    seasons: mapSeasons(m)
  }
}
