// AniList media → the list-card and compare-row DTOs.

import type { AnimeCard, CompareRow } from '#shared/anime'
import type { AniMedia } from '../types'
import {
  airedEpisodes, core, dateLabel, episodeProgress, metaStr, statusLabel, statusTone, stripHtml, truncate
} from './common'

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
    episodesTotal: m.episodes ?? null,
    episodesAired: airedEpisodes(m),
    episodeStatus: statusLabel(m.status ?? null),
    statusTone: statusTone(m.status ?? null),
    premiereStr: m.status === 'NOT_YET_RELEASED' ? (dateLabel(m) || 'TBA') : undefined
  }
}

// Numeric critics/audience/delta drive the client's divergence dot plot, sort tabs
// and verdict math — no rank baked in (the client re-ranks per sort tab).
export function mapCompare(list: AniMedia[]): CompareRow[] {
  return list.map((m) => {
    const c = core(m)
    return {
      id: m.id,
      title: c.title,
      genre: c.genre,
      accent: c.accent,
      critics: c.avg,
      audience: Number((c.mean / 10).toFixed(1)),
      delta: Math.round(c.mean - c.avg),
      criticsStr: c.criticsStr,
      audienceStr: c.audienceStr,
      favouritesStr: c.favouritesStr,
      metarank: c.avg
    }
  })
}
