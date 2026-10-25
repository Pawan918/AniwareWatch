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
import { ANILIST_MAX_RESULTS, genresKey } from '#shared/anime'
import { fetchAiringSchedules, fetchAnimeMediaDetail, fetchAnimeSearch, fetchTopMedia, fetchUpcomingMedia } from './client'
import {
  fetchJikanEpisodeDetail,
  fetchJikanEpisodeForum,
  fetchJikanEpisodes,
  type JikanEpisodeDetail,
  type JikanEpisodesPage,
  type JikanForumTopic
} from './jikan'
import { mapAiringSchedule, mapCard, mapCompare, mapDetail, mapEpisode, mapEpisodeDetail, mapSyntheticEpisodes, matchingDiscussion, SYNTHETIC_PAGE_SIZE, syntheticEpisodeCount } from './mappers'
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
// these throw (and the caller turns that into a 502), so a transient outage is
// never written into the cache.
//
// Exceptions — an empty page PAST the first is a real answer, not a failure:
// AniList advertises total=5000/lastPage=416 for filtered queries but the
// filtered set can end far earlier, and pages beyond it return 200 with no
// media. Likewise an empty FIRST page of a genre-filtered query is a real
// answer (a combo like Ecchi+Mecha+Sports can match nothing). Both resolve
// (and cache) so the caller can report an honest empty page instead of
// erroring the whole section. Only an empty unfiltered first page — the top
// list can never legitimately be empty — still throws.
const cachedTopMedia = defineCachedFunction(
  async (genres: string[], perPage: number, page: number, sort: string[]): Promise<{ media: AniMedia[]; pageInfo: AniPageInfo }> => {
    const res = await fetchTopMedia(genres, perPage, page, sort)
    if (!res.media.length && ((page === 1 && !genres.length) || !res.pageInfo)) throw new Error('AniList returned no media')
    return res
  },
  {
    maxAge: 60 * 30,
    name: 'anime-list',
    getKey: (genres, perPage, page, sort) => `${genresKey(genres)}:${perPage}:${page}:${(sort || []).join(',')}`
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
// persisted (same throw-inside-cache policy as the AniList memos above). The v2 name
// retires entries cached before `lastPage` was part of the shape.
const cachedEpisodes = defineCachedFunction(
  async (idMal: number, page: number): Promise<JikanEpisodesPage> => {
    const res = await fetchJikanEpisodes(idMal, page)
    if (!res.episodes.length) throw new Error('Jikan returned no episodes')
    return res
  },
  { maxAge: 60 * 60 * 12, name: 'anime-episodes-v2', getKey: (idMal: number, page: number) => `${idMal}:${page}` }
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

function logUpstreamError(scope: string, err: any) {
  console.error('[anime] %s upstream-error name=%s status=%s msg=%s', scope, err?.name, err?.status, err?.message)
}

// Declarative "live AniList or an honest error" policy: every section read follows the
// same shape — try the cached primary, and on any failure log the scope and rethrow a
// 502 so the route responds with a real error the client surfaces (error + refresh).
// We no longer mask outages with sample data. Graceful-degradation reads (search →
// [], episodes → synthetic) keep their own local try/catch and do NOT use this.
async function fromUpstream<T>(scope: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (err) {
    logUpstreamError(scope, err)
    throw createError({ statusCode: 502, statusMessage: 'AniList is temporarily unavailable.' })
  }
}

export async function getAnimeList(
  genres: string[] = [],
  page = 1,
  dir: SortDir = 'desc'
): Promise<AnimeListResponse> {
  const sort = dir === 'asc' ? ['SCORE'] : ['SCORE_DESC']
  const safePage = clampListPage(page)
  return fromUpstream(`list genres=${genresKey(genres)} page=${safePage}`, async () => {
    const { media, pageInfo } = await cachedTopMedia(genres, PER_PAGE, safePage, sort)
    return {
      items: media.map(mapCard),
      ...clampPageInfo(pageInfo)
    }
  })
}

// Free-text title search for the header dropdown. Blank/short queries short-circuit
// to []. Failure/no-match also degrades to an empty result set rather than erroring:
// error+refresh is the wrong UX for a typeahead, so this stays graceful (never throws).
export async function searchAnime(query: string): Promise<AnimeSearchResponse> {
  const q = query.trim()
  if (q.length < SEARCH_MIN_CHARS) return { query: q, results: [] }
  try {
    return { query: q, results: (await cachedSearch(q)).map(mapCard) }
  } catch (err) {
    logUpstreamError(`search q=${q}`, err)
    return { query: q, results: [] }
  }
}

// Top N by AniList's live trending rank, for the home hero spotlight. Reuses the
// list memo — its cache key includes the sort, so TRENDING_DESC entries never
// collide with the SCORE_DESC browse pages.
const TRENDING_COUNT = 10

export async function getTrending(): Promise<AnimeTrendingResponse> {
  return fromUpstream('trending', async () => {
    const { media } = await cachedTopMedia([], TRENDING_COUNT, 1, ['TRENDING_DESC'])
    return { items: media.map(mapCard) }
  })
}

export async function getCompare(): Promise<AnimeCompareResponse> {
  return fromUpstream('compare', async () => {
    // POPULARITY_DESC, not SCORE_DESC: at the top of the score ranking AniList's
    // averageScore and meanScore are near-identical (delta ≈ 0 for all rows),
    // which flattens the divergence view. Popular titles carry the real
    // critic/fan gaps the dot plot exists to show.
    const { media } = await cachedTopMedia([], 10, 1, ['POPULARITY_DESC'])
    return { rows: mapCompare(media) }
  })
}

// An unknown/deleted id makes AniList answer HTTP 404 (ofetch then throws with
// statusCode 404); a 200-with-null Media surfaces as our own 'not found'. Map either
// to a real 404 so the page shows its branded not-found view, and any other failure
// (timeout, 5xx, rate-limit) to a retryable 502. No sample-anime substitute.
export async function getAnimeDetail(id: number): Promise<AnimeDetailResponse> {
  try {
    return { detail: mapDetail(await cachedDetail(id)) }
  } catch (err: any) {
    logUpstreamError(`detail id=${id}`, err)
    const notFound = (err?.statusCode ?? err?.status ?? err?.response?.status) === 404 || err?.message === 'not found'
    throw createError({
      statusCode: notFound ? 404 : 502,
      statusMessage: notFound ? 'Anime not found' : 'AniList is temporarily unavailable.'
    })
  }
}

// One page of episodes for an AniList id. Resolves idMal from the cached detail; if
// there's no MAL mapping we return 'unavailable' WITHOUT calling Jikan. When Jikan
// yields nothing (it returns [] for most single-episode titles — movies, one-shot
// OVAs) or fails, we synthesize placeholder episodes from the AniList media so the
// detail page still links into /watch; only if nothing can be synthesized do we
// degrade to 'unavailable'. Synthesis happens in the catch, outside cachedEpisodes,
// so synthetic rows are never persisted under the Jikan cache name.
// page 'last' serves the newest block (the detail page lists newest-first): page 1
// is read to learn lastPage, then that page is fetched — both cached.
export async function getAnimeEpisodes(id: number, page: number | 'last' = 1): Promise<AnimeEpisodesResponse> {
  const unavailable = (): AnimeEpisodesResponse =>
    ({ episodes: [], page: 1, lastPage: 1, hasNextPage: false, source: 'unavailable' })

  let media: AniMedia | null = null
  try {
    media = await cachedDetail(id)
  } catch {
    // detail unavailable (e.g. AniList down) — fall through to unavailable
  }
  const idMal = media?.idMal ?? null
  if (media == null || idMal == null) return unavailable()
  const m = media

  // Synthetic lists page the same way Jikan does (100 per page), so the client's
  // range picker works on either source; a page past the end degrades to unavailable.
  const synthetic = (): AnimeEpisodesResponse => {
    const lastPage = Math.max(1, Math.ceil(syntheticEpisodeCount(m) / SYNTHETIC_PAGE_SIZE))
    const resPage = page === 'last' ? lastPage : page
    const episodes = mapSyntheticEpisodes(m, resPage)
    return episodes.length
      ? { episodes, page: resPage, lastPage, hasNextPage: resPage < lastPage, source: 'synthetic' }
      : unavailable()
  }

  const respond = (res: JikanEpisodesPage, resPage: number): AnimeEpisodesResponse =>
    ({ episodes: res.episodes.map(mapEpisode), page: resPage, lastPage: res.lastPage, hasNextPage: res.hasNextPage, source: 'jikan' })

  try {
    if (page !== 'last') return respond(await cachedEpisodes(idMal, page), page)

    const first = await cachedEpisodes(idMal, 1)
    if (first.lastPage <= 1) return respond(first, 1)
    try {
      return respond(await cachedEpisodes(idMal, first.lastPage), first.lastPage)
    } catch (err) {
      // Last page failed — page 1 still beats synthetic rows.
      logUpstreamError(`episodes id=${id} mal=${idMal} page=${first.lastPage}`, err)
      return respond(first, 1)
    }
  } catch (err) {
    logUpstreamError(`episodes id=${id} mal=${idMal} page=${page}`, err)
    return synthetic()
  }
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
    logUpstreamError(`episode-detail id=${id} mal=${idMal} episode=${episode}`, error)
    return unavailable('Jikan has no additional information for this episode.')
  }
}

// The three schedule reads below have no fallback: on failure they throw 502 so the
// section shows error+refresh. Inventing fake air times would misrepresent real-world
// schedule state, and an empty list would read as an honest "nothing airing".

export async function getWeeklySchedule(): Promise<WeeklyScheduleResponse> {
  const now = Math.floor(Date.now() / 1000)
  return fromUpstream('schedule-week', async () => ({
    entries: mapAiringSchedule(await cachedWeeklySchedule()).sort((a, b) => a.airingAt - b.airingAt),
    windowStart: now,
    windowEnd: now + SCHEDULE_FUTURE_WINDOW_S
  }))
}

export async function getLatestEpisodes(): Promise<LatestEpisodesResponse> {
  return fromUpstream('latest-episodes', async () => ({
    entries: mapAiringSchedule(await cachedLatestEpisodes()).sort((a, b) => b.airingAt - a.airingAt)
  }))
}

export async function getUpcomingAnime(page = 1): Promise<AnimeListResponse> {
  const safePage = clampListPage(page)
  return fromUpstream(`upcoming page=${safePage}`, async () => {
    const { media, pageInfo } = await cachedUpcoming(PER_PAGE, safePage)
    return {
      items: media.map(mapCard),
      ...clampPageInfo(pageInfo)
    }
  })
}
