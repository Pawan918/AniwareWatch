import type {
  AnimeCompareResponse,
  AnimeDetailResponse,
  AnimeEpisodeDetailResponse,
  AnimeEpisodesResponse,
  AnimeListResponse,
  AnimeSearchResponse,
  AnimeTrendingResponse,
  LatestEpisodesResponse,
  SortDir,
  WeeklyScheduleResponse
} from '#shared/anime'
import { ANILIST_MAX_RESULTS } from '#shared/anime'
import { fetchAiringSchedules, fetchAnimeMediaDetail, fetchAnimeSearch, fetchTopMedia, fetchUpcomingMedia } from './client'
import { FALLBACK_MEDIA } from './fallback'
import {
  fetchJikanEpisodeDetail,
  fetchJikanEpisodeForum,
  fetchJikanEpisodes,
  type JikanEpisode,
  type JikanEpisodeDetail,
  type JikanForumTopic
} from './jikan'
import { mapAiringSchedule, mapCard, mapCompare, mapDetail, mapEpisode, mapEpisodeDetail, mapSyntheticEpisodes, matchingDiscussion } from './mappers'
import type { AniAiringSchedule, AniMedia, AniPageInfo } from './types'

const PER_PAGE = 12
const SEARCH_PER_PAGE = 8
const SEARCH_MIN_CHARS = 2

// AniList refuses to serve entries past its 5000-result depth cap, yet reports the
// capped figure in pageInfo.total/lastPage verbatim. Clamp everything we emit — and
// every page we request — to the depth that is actually reachable. floor, not ceil:
// AniList won't serve the partial page that crosses the cap (416 at 12/page).
const MAX_LIST_PAGE = Math.max(1, Math.floor(ANILIST_MAX_RESULTS / PER_PAGE))

function clampListPage(page: number): number {
  return Math.min(Math.max(1, Math.floor(page) || 1), MAX_LIST_PAGE)
}

function clampPageInfo(pageInfo: AniPageInfo) {
  const lastPage = Math.min(Math.max(1, pageInfo.lastPage), MAX_LIST_PAGE)
  const page = Math.min(Math.max(1, pageInfo.currentPage), lastPage)
  return {
    page,
    perPage: PER_PAGE,
    total: Math.min(pageInfo.total, ANILIST_MAX_RESULTS),
    lastPage,
    hasNextPage: pageInfo.hasNextPage && page < lastPage
  }
}

const SCHEDULE_PAST_WINDOW_S = 60 * 60 * 48 // Latest Episodes: last 48h
const SCHEDULE_FUTURE_WINDOW_S = 60 * 60 * 24 * 7 // This Week: next 7 days
const SCHEDULE_PAGE_CAP = 8 // hard stop even if hasNextPage=true, bounds worst-case latency;
// the fetch sorts TIME ascending, so hitting the cap thins the LAST days of the week first
const SCHEDULE_PER_PAGE = 50

// Caching lives around the throw-on-failure fetch, not on the route handler.
// Nitro only persists resolved values: when AniList fails or returns nothing,
// these throw, so fallback data is never written into the cache.
//
// Exception — an empty page PAST the first is a real answer, not a failure:
// AniList advertises total=5000/lastPage=416 for filtered queries but the
// filtered set can end far earlier, and pages beyond it return 200 with no
// media. Those resolve (and cache) so the caller can report an honest empty
// page instead of degrading to the local fallback list.
const cachedTopMedia = defineCachedFunction(
  async (genre: string | null, perPage: number, page: number, sort: string[]): Promise<{ media: AniMedia[]; pageInfo: AniPageInfo }> => {
    const res = await fetchTopMedia(genre, perPage, page, sort)
    if (!res.media.length && (page === 1 || !res.pageInfo)) throw new Error('AniList returned no media')
    return res
  },
  {
    maxAge: 60 * 30,
    name: 'anime-list',
    getKey: (genre, perPage, page, sort) => `${genre ?? 'All'}:${perPage}:${page}:${(sort || []).join(',')}`
  }
)

// Free-text search, cached 30m per normalized query. Throws on empty so a miss is
// never persisted (same throw-inside-cache policy as the list memo).
const cachedSearch = defineCachedFunction(
  async (query: string): Promise<AniMedia[]> => {
    const media = await fetchAnimeSearch(query, SEARCH_PER_PAGE)
    if (!media.length) throw new Error('AniList returned no matches')
    return media
  },
  { maxAge: 60 * 30, name: 'anime-search', getKey: (query: string) => query }
)

// Exported so the episodes path can resolve idMal from the already-cached detail
// rather than issuing a second AniList lookup.
export const cachedDetail = defineCachedFunction(
  async (id: number): Promise<AniMedia> => await fetchAnimeMediaDetail(id),
  { maxAge: 60 * 60, name: 'anime-detail', getKey: (id: number) => String(id) }
)

// One Jikan page, cached 12h. Throws on empty so a failure/empty response is never
// persisted (same throw-inside-cache policy as the AniList memos above).
const cachedEpisodes = defineCachedFunction(
  async (idMal: number, page: number): Promise<{ episodes: JikanEpisode[]; hasNextPage: boolean }> => {
    const res = await fetchJikanEpisodes(idMal, page)
    if (!res.episodes.length) throw new Error('Jikan returned no episodes')
    return res
  },
  { maxAge: 60 * 60 * 12, name: 'anime-episodes', getKey: (idMal: number, page: number) => `${idMal}:${page}` }
)

const cachedEpisodeDetail = defineCachedFunction(
  async (idMal: number, episode: number): Promise<JikanEpisodeDetail> =>
    await fetchJikanEpisodeDetail(idMal, episode),
  {
    maxAge: 60 * 60 * 12,
    name: 'anime-episode-detail',
    getKey: (idMal: number, episode: number) => `${idMal}:${episode}`
  }
)

const cachedEpisodeForum = defineCachedFunction(
  async (idMal: number): Promise<JikanForumTopic[]> =>
    await fetchJikanEpisodeForum(idMal),
  {
    maxAge: 60 * 60,
    name: 'anime-episode-forum',
    getKey: (idMal: number) => String(idMal)
  }
)

async function fetchAllAiringSchedules(
  airingAtGreater: number,
  airingAtLesser: number,
  sort: string[]
): Promise<AniAiringSchedule[]> {
  const out: AniAiringSchedule[] = []
  for (let page = 1; page <= SCHEDULE_PAGE_CAP; page++) {
    const { schedules, hasNextPage } = await fetchAiringSchedules(airingAtGreater, airingAtLesser, sort, page, SCHEDULE_PER_PAGE)
    out.push(...schedules)
    if (!hasNextPage) break
  }
  return out
}

// This Week: paginated forward fetch, cached 10m — shorter than the 30m list cache
// since episodes air continuously and this data goes stale faster.
const cachedWeeklySchedule = defineCachedFunction(
  async (): Promise<AniAiringSchedule[]> => {
    const now = Math.floor(Date.now() / 1000)
    const schedules = await fetchAllAiringSchedules(now, now + SCHEDULE_FUTURE_WINDOW_S, ['TIME'])
    if (!schedules.length) throw new Error('AniList returned no airing schedule')
    return schedules
  },
  { maxAge: 60 * 10, name: 'anime-schedule-week', getKey: () => 'week' }
)

// Latest Episodes: single page, sort TIME_DESC, cached 10m.
const cachedLatestEpisodes = defineCachedFunction(
  async (): Promise<AniAiringSchedule[]> => {
    const now = Math.floor(Date.now() / 1000)
    const { schedules } = await fetchAiringSchedules(now - SCHEDULE_PAST_WINDOW_S, now, ['TIME_DESC'], 1, SCHEDULE_PER_PAGE)
    if (!schedules.length) throw new Error('AniList returned no recent episodes')
    return schedules
  },
  { maxAge: 60 * 10, name: 'anime-latest-episodes', getKey: () => 'latest' }
)

// Upcoming: same 30m TTL as the browse list — a popularity-ranked upcoming slate
// doesn't churn as fast as live airing schedules.
const cachedUpcoming = defineCachedFunction(
  async (perPage: number, page: number) => {
    const res = await fetchUpcomingMedia(perPage, page)
    // Same empty-deep-page exception as cachedTopMedia above.
    if (!res.media.length && (page === 1 || !res.pageInfo)) throw new Error('AniList returned no upcoming media')
    return res
  },
  { maxAge: 60 * 30, name: 'anime-upcoming', getKey: (perPage: number, page: number) => `${perPage}:${page}` }
)

function logFallback(scope: string, err: any) {
  console.error('[anime] %s fallback name=%s status=%s msg=%s', scope, err?.name, err?.status, err?.message)
}

// Declarative "live AniList, else local fallback" policy: every repository read follows the
// same shape — try the cached primary, and on any failure log the scope and serve fallback
// data. Each call site just declares its primary and its fallback.
async function withFallback<T>(scope: string, primary: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await primary()
  } catch (err) {
    logFallback(scope, err)
    return fallback()
  }
}

export async function getAnimeList(
  genre?: string,
  page = 1,
  dir: SortDir = 'desc'
): Promise<AnimeListResponse> {
  const g = genre && genre !== 'All' ? genre : null
  const sort = dir === 'asc' ? ['SCORE'] : ['SCORE_DESC']
  const safePage = clampListPage(page)
  return withFallback<AnimeListResponse>(
    `list genre=${genre ?? 'All'} page=${safePage}`,
    async () => {
      const { media, pageInfo } = await cachedTopMedia(g, PER_PAGE, safePage, sort)
      return {
        items: media.map(mapCard),
        source: 'anilist',
        ...clampPageInfo(pageInfo)
      }
    },
    () => {
      const all = g ? FALLBACK_MEDIA.filter(m => (m.genres || []).includes(g)) : FALLBACK_MEDIA
      const sorted = [...all].sort((a, b) =>
        dir === 'asc' ? (a.averageScore ?? 0) - (b.averageScore ?? 0) : (b.averageScore ?? 0) - (a.averageScore ?? 0)
      )
      const total = sorted.length
      const lastPage = Math.max(1, Math.ceil(total / PER_PAGE))
      const clamped = Math.min(Math.max(1, page), lastPage)
      const start = (clamped - 1) * PER_PAGE
      return {
        items: sorted.slice(start, start + PER_PAGE).map(mapCard),
        source: 'fallback',
        page: clamped,
        perPage: PER_PAGE,
        total,
        lastPage,
        hasNextPage: clamped < lastPage
      }
    }
  )
}

// Free-text title search for the header dropdown. Blank/short queries short-circuit
// to []. AniList is the only source (the local fallback isn't a real search index),
// so any failure or no-match also degrades to an empty result set.
export async function searchAnime(query: string): Promise<AnimeSearchResponse> {
  const q = query.trim()
  if (q.length < SEARCH_MIN_CHARS) return { query: q, results: [] }
  return withFallback<AnimeSearchResponse>(
    `search q=${q}`,
    async () => ({ query: q, results: (await cachedSearch(q)).map(mapCard) }),
    () => ({ query: q, results: [] })
  )
}

// Top N by AniList's live trending rank, for the home hero spotlight. Reuses the
// list memo — its cache key includes the sort, so TRENDING_DESC entries never
// collide with the SCORE_DESC browse pages.
const TRENDING_COUNT = 10

export async function getTrending(): Promise<AnimeTrendingResponse> {
  return withFallback<AnimeTrendingResponse>(
    'trending',
    async () => {
      const { media } = await cachedTopMedia(null, TRENDING_COUNT, 1, ['TRENDING_DESC'])
      return { items: media.map(mapCard), source: 'anilist' }
    },
    () => ({ items: FALLBACK_MEDIA.slice(0, TRENDING_COUNT).map(mapCard), source: 'fallback' })
  )
}

export async function getCompare(): Promise<AnimeCompareResponse> {
  return withFallback<AnimeCompareResponse>(
    'compare',
    async () => {
      const { media } = await cachedTopMedia(null, 8, 1, ['SCORE_DESC'])
      return { rows: mapCompare(media), source: 'anilist' }
    },
    () => ({ rows: mapCompare(FALLBACK_MEDIA.slice(0, 8)), source: 'fallback' })
  )
}

export async function getAnimeDetail(id: number): Promise<AnimeDetailResponse> {
  return withFallback<AnimeDetailResponse>(
    `detail id=${id}`,
    async () => ({ detail: mapDetail(await cachedDetail(id)), source: 'anilist' }),
    () => {
      const m = FALLBACK_MEDIA.find(x => x.id === id) || FALLBACK_MEDIA[0]
      return { detail: m ? mapDetail(m) : null, source: 'fallback' }
    }
  )
}

// One page of episodes for an AniList id. Resolves idMal from the cached detail; if
// there's no MAL mapping we return 'unavailable' WITHOUT calling Jikan. When Jikan
// yields nothing (it returns [] for most single-episode titles — movies, one-shot
// OVAs) or fails, we synthesize placeholder episodes from the AniList media so the
// detail page still links into /watch; only if nothing can be synthesized do we
// degrade to 'unavailable'. Synthesis happens in the fallback, outside cachedEpisodes,
// so synthetic rows are never persisted under the Jikan cache name.
export async function getAnimeEpisodes(id: number, page = 1): Promise<AnimeEpisodesResponse> {
  const unavailable = (): AnimeEpisodesResponse => ({ episodes: [], page, hasNextPage: false, source: 'unavailable' })

  let media: AniMedia | null = null
  try {
    media = await cachedDetail(id)
  } catch {
    // detail unavailable (e.g. AniList down) — fall through to unavailable
  }
  const idMal = media?.idMal ?? null
  if (media == null || idMal == null) return unavailable()
  const m = media

  // Synthetic lists are single-page (hasNextPage: false), so the client never asks
  // for page > 1; if something else does, degrade rather than repeat the list.
  const synthetic = (): AnimeEpisodesResponse => {
    const episodes = page === 1 ? mapSyntheticEpisodes(m) : []
    return episodes.length
      ? { episodes, page, hasNextPage: false, source: 'synthetic' }
      : unavailable()
  }

  return withFallback<AnimeEpisodesResponse>(
    `episodes id=${id} mal=${idMal} page=${page}`,
    async () => {
      const { episodes, hasNextPage } = await cachedEpisodes(idMal, page)
      return { episodes: episodes.map(mapEpisode), page, hasNextPage, source: 'jikan' }
    },
    synthetic
  )
}

export async function getAnimeEpisodeDetail(
  id: number,
  episode: number
): Promise<AnimeEpisodeDetailResponse> {
  const unavailable = (message: string): AnimeEpisodeDetailResponse => ({
    source: 'unavailable',
    episode: null,
    discussion: null,
    message
  })

  let idMal: number | null = null
  try {
    idMal = (await cachedDetail(id)).idMal ?? null
  } catch {
    return unavailable('Anime information is temporarily unavailable.')
  }
  if (idMal == null) {
    return unavailable('This anime has no MyAnimeList mapping for Jikan episode information.')
  }

  try {
    const [detail, topics] = await Promise.all([
      cachedEpisodeDetail(idMal, episode),
      cachedEpisodeForum(idMal).catch(() => [])
    ])
    return {
      source: 'jikan',
      episode: mapEpisodeDetail(detail, episode),
      discussion: matchingDiscussion(topics, episode),
      message: null
    }
  } catch (error: any) {
    logFallback(`episode-detail id=${id} mal=${idMal} episode=${episode}`, error)
    return unavailable('Jikan has no additional information for this episode.')
  }
}

// Fallback for all three schedule reads below is an empty list, not synthesized
// data: FALLBACK_MEDIA has zero RELEASING/NOT_YET_RELEASED entries, and inventing
// fake air times would misrepresent real-world schedule state.

export async function getWeeklySchedule(): Promise<WeeklyScheduleResponse> {
  const now = Math.floor(Date.now() / 1000)
  return withFallback<WeeklyScheduleResponse>(
    'schedule-week',
    async () => ({
      entries: mapAiringSchedule(await cachedWeeklySchedule()).sort((a, b) => a.airingAt - b.airingAt),
      windowStart: now,
      windowEnd: now + SCHEDULE_FUTURE_WINDOW_S,
      source: 'anilist'
    }),
    () => ({ entries: [], windowStart: now, windowEnd: now + SCHEDULE_FUTURE_WINDOW_S, source: 'fallback' })
  )
}

export async function getLatestEpisodes(): Promise<LatestEpisodesResponse> {
  return withFallback<LatestEpisodesResponse>(
    'latest-episodes',
    async () => ({
      entries: mapAiringSchedule(await cachedLatestEpisodes()).sort((a, b) => b.airingAt - a.airingAt),
      source: 'anilist'
    }),
    () => ({ entries: [], source: 'fallback' })
  )
}

export async function getUpcomingAnime(page = 1): Promise<AnimeListResponse> {
  const safePage = clampListPage(page)
  return withFallback<AnimeListResponse>(
    `upcoming page=${safePage}`,
    async () => {
      const { media, pageInfo } = await cachedUpcoming(PER_PAGE, safePage)
      return {
        items: media.map(mapCard),
        source: 'anilist',
        ...clampPageInfo(pageInfo)
      }
    },
    () => ({ items: [], source: 'fallback', page: 1, perPage: PER_PAGE, total: 0, lastPage: 1, hasNextPage: false })
  )
}
