// MyAnimeList episode data via the Jikan API. AniList carries no per-episode
// ratings, so per-episode score/filler/recap come from here, joined by idMal.
// Mirrors client.ts's aniList(): one shared fetch helper with base URL + hard timeout.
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

function jikanFetch<T>(path: string, query?: Record<string, unknown>): Promise<T> {
  return $fetch<T>(`${JIKAN}${path}`, {
    query,
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
}

export interface JikanEpisodesPage {
  episodes: JikanEpisode[]
  hasNextPage: boolean
  lastPage: number
}

// One Jikan page (100 episodes). Caller decides caching/fallback.
export async function fetchJikanEpisodes(idMal: number, page: number): Promise<JikanEpisodesPage> {
  const res = await jikanFetch<JikanEpisodesPayload>(`/anime/${idMal}/episodes`, { page })
  return {
    episodes: res?.data ?? [],
    hasNextPage: !!res?.pagination?.has_next_page,
    lastPage: Math.max(1, res?.pagination?.last_visible_page ?? 1)
  }
}

export async function fetchJikanEpisodeDetail(
  idMal: number,
  episode: number
): Promise<JikanEpisodeDetail> {
  const res = await jikanFetch<JikanEpisodeDetailPayload>(`/anime/${idMal}/episodes/${episode}`)
  if (!res?.data) throw new Error('Jikan returned no episode detail')
  return res.data
}

export async function fetchJikanEpisodeForum(idMal: number): Promise<JikanForumTopic[]> {
  const res = await jikanFetch<JikanForumPayload>(`/anime/${idMal}/forum`, { filter: 'episode' })
  return res?.data ?? []
}
