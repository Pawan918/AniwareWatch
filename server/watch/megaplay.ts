import type {
  AnimeWatchResponse,
  WatchEpisode,
  WatchLanguage
} from '#shared/anime'
import { cachedDetail } from '#server/anime/repository'
import type { AniMedia } from '#server/anime/types'

const DEFAULT_EMBED_URL = 'https://megaplay.buzz'
const MAX_EPISODES = 5000

interface WatchSubject {
  animeId: number | null
  title: string
  episodeCount: number
}

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function titleText(media: AniMedia): string {
  return (
    stringValue(media.title?.english) ||
    stringValue(media.title?.romaji) ||
    stringValue(media.title?.native)
  )
}

function slugTitle(slug: string): string {
  return slug
    .replace(/^\d+[-_]?/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function animeIdFromSlug(slug: string): number | null {
  const match = slug.match(/^(\d+)(?:[-_]|$)/)
  const id = match ? Number(match[1]) : (/^\d+$/.test(slug) ? Number(slug) : NaN)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function knownEpisodeCount(media: AniMedia, requestedEpisode: number): number {
  const planned = typeof media.episodes === 'number' ? media.episodes : 0
  const hasNextAiringEpisode = typeof media.nextAiringEpisode?.episode === 'number'
  const aired = hasNextAiringEpisode
    ? Math.max(0, media.nextAiringEpisode!.episode! - 1)
    : planned
  return Math.min(MAX_EPISODES, Math.max(aired, requestedEpisode))
}

async function resolveSubject(rawSlug: string, requestedEpisode: number): Promise<WatchSubject> {
  const slug = rawSlug.trim()
  const animeId = animeIdFromSlug(slug)
  const fallbackTitle = slugTitle(slug) || (animeId ? `Anime ${animeId}` : 'Anime')

  if (animeId == null) {
    return { animeId: null, title: fallbackTitle, episodeCount: requestedEpisode }
  }

  try {
    const media = await cachedDetail(animeId)
    return {
      animeId,
      title: titleText(media) || fallbackTitle,
      episodeCount: knownEpisodeCount(media, requestedEpisode)
    }
  } catch {
    // The embed only needs the AniList id, so playback can still work when the
    // detail API is temporarily unavailable.
    return { animeId, title: fallbackTitle, episodeCount: requestedEpisode }
  }
}

function embedBaseUrl(value: unknown): string {
  const candidate = stringValue(value) || DEFAULT_EMBED_URL
  try {
    const url = new URL(candidate)
    if (!['http:', 'https:'].includes(url.protocol)) return DEFAULT_EMBED_URL
    return url.toString().replace(/\/+$/, '')
  } catch {
    return DEFAULT_EMBED_URL
  }
}

function episodeList(count: number): WatchEpisode[] {
  return Array.from({ length: count }, (_, index) => {
    const number = index + 1
    return {
      id: String(number),
      number,
      title: `Episode ${number}`,
      url: null
    }
  })
}

export function normalizeWatchLanguage(value: unknown): WatchLanguage {
  return stringValue(value).toLowerCase() === 'dub' ? 'dub' : 'sub'
}

export async function getAnimeWatch(
  slug: string,
  requestedEpisode: number,
  requestedLanguage?: unknown
): Promise<AnimeWatchResponse> {
  const config = useRuntimeConfig()
  const language = normalizeWatchLanguage(requestedLanguage)
  const subject = await resolveSubject(slug, requestedEpisode)
  const episodes = episodeList(subject.episodeCount)
  const selectedEpisode = episodes[requestedEpisode - 1] || {
    id: String(requestedEpisode),
    number: requestedEpisode,
    title: `Episode ${requestedEpisode}`,
    url: null
  }

  if (subject.animeId == null) {
    return {
      source: 'unavailable',
      provider: 'MegaPlay',
      server: language,
      title: subject.title,
      animeId: null,
      providerAnimeId: null,
      requestedEpisode,
      selectedEpisode,
      episodes,
      language,
      embedUrl: null,
      message: 'This watch URL does not contain a valid AniList anime id.'
    }
  }

  const baseUrl = embedBaseUrl(config.megaplayEmbedUrl)
  const embedUrl = `${baseUrl}/stream/ani/${subject.animeId}/${requestedEpisode}/${language}`

  return {
    source: 'megaplay',
    provider: 'MegaPlay',
    server: language,
    title: subject.title,
    animeId: subject.animeId,
    providerAnimeId: String(subject.animeId),
    requestedEpisode,
    selectedEpisode,
    episodes,
    language,
    embedUrl,
    message: null
  }
}
