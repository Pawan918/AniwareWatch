// AniList airing-schedule nodes → the schedule/latest-episode feed DTOs.

import type { AiringScheduleEntry, ScheduleCard } from '#shared/anime'
import type { AniAiringSchedule, AniMedia } from '../types'
import { core, statusTone } from './common'

function mapScheduleCard(m: AniMedia): ScheduleCard {
  const c = core(m)
  return {
    id: m.id,
    title: c.title,
    native: m.title?.native || '',
    cover: m.coverImage?.large || m.coverImage?.extraLarge || null,
    color: c.color,
    accent: c.accent,
    genre: c.genre,
    statusTone: statusTone(m.status ?? null)
  }
}

// Drops entries with no media (deleted/private) or isAdult media — airingSchedules
// has no isAdult filter arg itself, so this is the only place to enforce it.
export function mapAiringSchedule(entries: AniAiringSchedule[]): AiringScheduleEntry[] {
  return entries
    .filter((e): e is AniAiringSchedule & { media: AniMedia } => !!e.media && !e.media.isAdult)
    .map(e => ({
      id: e.id,
      anime: mapScheduleCard(e.media),
      episode: e.episode,
      airingAt: e.airingAt
    }))
}
