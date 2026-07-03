// AniList media → the list-card and compare-row DTOs.

import type { AnimeCard, CompareRow, Verdict } from '#shared/anime'
import { VERDICT_COLORS, VERDICT_LABELS } from '#shared/anime'
import type { AniMedia } from '../types'
import {
  core, dateLabel, episodeProgress, metaStr, statusLabel, statusTone, stripHtml, truncate
} from './common'

function verdictOf(avg: number, mean: number): Verdict {
  const diff = mean - avg
  if (diff >= 1) return 'Fans'
  if (diff <= -1) return 'Critics'
  return 'Aligned'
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
    banner: m.bannerImage || null,
    color: c.color,
    accent: c.accent,
    meta: metaStr(m.seasonYear ?? null, m.episodes ?? null, c.studio),
    platsStr: streaming.slice(0, 3).join(' | '),
    episodeCount: episodeProgress(m),
    episodeStatus: statusLabel(m.status ?? null),
    statusTone: statusTone(m.status ?? null),
    premiereStr: m.status === 'NOT_YET_RELEASED' ? (dateLabel(m) || 'TBA') : undefined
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
