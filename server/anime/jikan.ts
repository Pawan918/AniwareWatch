// MyAnimeList episode data via the Jikan API. AniList carries no per-episode
// ratings, so per-episode score/filler/recap come from here, joined by idMal.
// Mirrors client.ts: module-local base URL + $fetch with a hard timeout.
const JIKAN = 'https://api.jikan.moe/v4'
const TIMEOUT_MS = 8000

export interface JikanEpisode {
  mal_id: number
  title: string
  aired: string | null
  score: number | null
  filler: boolean
  recap: boolean
  url: string | null
}

export interface JikanEpisodeDetail {
  mal_id: number
  url: string | null
  title: string
  title_japanese: string | null
  title_romanji: string | null
  duration: number | null
  aired: string | null
  filler: boolean
  recap: boolean
  synopsis: string | null
}

export interface JikanForumTopic {
  mal_id: number
  url: string
  title: string
  date: string | null
  author_username: string | null
  author_url: string | null
  comments: number
  last_comment?: {
    url?: string | null
    author_username?: string | null
    author_url?: string | null
    date?: string | null
  } | null
}

interface JikanEpisodesPayload {
  pagination?: { last_visible_page?: number; has_next_page?: boolean }
  data?: JikanEpisode[]
}

interface JikanEpisodeDetailPayload {
  data?: JikanEpisodeDetail
}

interface JikanForumPayload {
  data?: JikanForumTopic[]
}

// One Jikan page (100 episodes). Caller decides caching/fallback.
export async function fetchJikanEpisodes(
  idMal: number,
  page: number
): Promise<{ episodes: JikanEpisode[]; hasNextPage: boolean }> {
  const res = await $fetch<JikanEpisodesPayload>(`${JIKAN}/anime/${idMal}/episodes`, {
    query: { page },
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  return { episodes: res?.data ?? [], hasNextPage: !!res?.pagination?.has_next_page }
}

export async function fetchJikanEpisodeDetail(
  idMal: number,
  episode: number
): Promise<JikanEpisodeDetail> {
  const res = await $fetch<JikanEpisodeDetailPayload>(
    `${JIKAN}/anime/${idMal}/episodes/${episode}`,
    {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    }
  )
  if (!res?.data) throw new Error('Jikan returned no episode detail')
  return res.data
}

export async function fetchJikanEpisodeForum(idMal: number): Promise<JikanForumTopic[]> {
  const res = await $fetch<JikanForumPayload>(`${JIKAN}/anime/${idMal}/forum`, {
    query: { filter: 'episode' },
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  return res?.data ?? []
}
