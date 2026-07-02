// Jikan (MyAnimeList) episode data → the episode-list, episode-detail and
// forum-discussion DTOs. Joined to AniList by idMal in the repository.

import type { EpisodeItem, WatchEpisodeDetail, WatchEpisodeDiscussion } from '#shared/anime'
import { EPISODE_TOP_RATED_MIN } from '#shared/anime'
import type { JikanEpisode, JikanEpisodeDetail, JikanForumTopic } from '../jikan'
import type { AniMedia } from '../types'
import { airedEpisodes, dateLabel, formatDateLabel } from './common'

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
    airedStr: formatDateLabel(e.aired ?? null),
    url: e.url || null
  }
}

// Bounds the payload when we synthesize a long-running title (rare: only when
// Jikan is empty or failing for a multi-episode show).
const SYNTHETIC_EPISODE_CAP = 100

// AniList media → placeholder EpisodeItems for titles Jikan has no episode list for
// (movies and single-episode OVAs return data: [] from /anime/{id}/episodes). Counts
// only aired episodes so upcoming titles synthesize nothing; scores stay null
// (rendered as "—") because AniList has no per-episode ratings.
export function mapSyntheticEpisodes(m: AniMedia): EpisodeItem[] {
  const count = Math.min(airedEpisodes(m) ?? m.episodes ?? 0, SYNTHETIC_EPISODE_CAP)
  if (count < 1) return []
  const single = count === 1
  const airedStr = single ? dateLabel(m) : ''
  return Array.from({ length: count }, (_, i) => ({
    number: i + 1,
    title: single && m.format === 'MOVIE' ? 'Full movie' : `Episode ${i + 1}`,
    score: null,
    filler: false,
    recap: false,
    topRated: false,
    airedStr,
    url: null
  }))
}

function durationLabel(seconds: number | null): string {
  if (!seconds || seconds < 1) return ''
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return remainder ? `${minutes}m ${remainder}s` : `${minutes}m`
}

export function mapEpisodeDetail(raw: JikanEpisodeDetail, episode: number): WatchEpisodeDetail {
  return {
    number: episode,
    malId: raw.mal_id,
    url: raw.url,
    title: raw.title || `Episode ${episode}`,
    titleJapanese: raw.title_japanese || null,
    titleRomanji: raw.title_romanji || null,
    duration: raw.duration,
    durationLabel: durationLabel(raw.duration),
    aired: raw.aired,
    airedLabel: formatDateLabel(raw.aired),
    filler: !!raw.filler,
    recap: !!raw.recap,
    synopsis: raw.synopsis || null
  }
}

// Find the "Episode N Discussion" thread among the anime's episode forum topics.
export function matchingDiscussion(topics: JikanForumTopic[], episode: number): WatchEpisodeDiscussion | null {
  const pattern = new RegExp(`\\bEpisode\\s+${episode}\\s+Discussion\\b`, 'i')
  const topic = topics.find(item => pattern.test(item.title))
  if (!topic) return null

  const last = topic.last_comment
  return {
    id: topic.mal_id,
    url: topic.url,
    title: topic.title,
    date: topic.date,
    dateLabel: formatDateLabel(topic.date),
    authorUsername: topic.author_username,
    authorUrl: topic.author_url,
    comments: Number(topic.comments) || 0,
    lastComment: last
      ? {
          url: last.url || null,
          authorUsername: last.author_username || null,
          authorUrl: last.author_url || null,
          date: last.date || null,
          dateLabel: formatDateLabel(last.date)
        }
      : null
  }
}
