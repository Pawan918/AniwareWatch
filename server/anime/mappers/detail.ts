// AniList media → the full AnimeDetail DTO (score distribution, cast, staff,
// seasons, source links, recommendations).

import type {
  AnimeDetail, AnimeSeason, Band, CastMember, RelatedItem, ScoreBucket, SourceLink,
  StaffCredit, WatchPlatform
} from '#shared/anime'
import { bandValue, SCORE_COLORS } from '#shared/anime'
import type { AniMedia } from '../types'
import {
  airedEpisodes, core, dateLabel, dateSortKey, episodeProgress, formatCount, malUrlFor, mediaMeta,
  metaStr, relationLabel, seasonMeta, statusLabel, statusTone, stripHtml, titleOf, truncate
} from './common'

type RelationEdge = NonNullable<NonNullable<AniMedia['relations']>['edges']>[number]

// MetaRank label thresholds (85 / 70 / 50).
const MR_LABEL_BANDS: Band<string>[] = [
  { min: 85, value: 'Universal acclaim' },
  { min: 70, value: 'Generally favorable' },
  { min: 50, value: 'Mixed reception' }
]
function mrLabel(avg: number): string {
  return bandValue(avg, MR_LABEL_BANDS, 'Underrated')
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
    genre: c.genre,
    accent: c.accent,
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
    episodesTotal: m.episodes ?? null,
    episodesAired: airedEpisodes(m),
    siteUrl: m.siteUrl ?? null,
    malUrl: malUrlFor('ANIME', m.idMal),
    staff: mapStaff(m),
    sourceLinks: mapSourceLinks(m),
    seasons: mapSeasons(m)
  }
}
