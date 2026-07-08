import type {
  AnimeCompareResponse,
  AnimeDetailResponse,
  AnimeListQuery,
  AnimeListResponse,
  AnimeSearchResponse,
  AnimeTrendingResponse,
  LatestEpisodesResponse,
  WeeklyScheduleResponse
} from '#shared/anime'
import { normalizeListQuery } from '#shared/anime'

export function fetchAnimeList(query: AnimeListQuery = {}) {
  const { genres, page, dir } = normalizeListQuery(query)
  // Genres travel as one comma-joined param (?genres=Action,Romance) rather than
  // repeated array params; the server-side normalizeListQuery splits it back.
  return $fetch<AnimeListResponse>('/api/anime/list', {
    query: { ...(genres.length ? { genres: genres.join(',') } : {}), page, dir }
  })
}

export function fetchAnimeSearch(q: string) {
  return $fetch<AnimeSearchResponse>('/api/anime/search', { query: { q } })
}

export function fetchAnimeCompare() {
  return $fetch<AnimeCompareResponse>('/api/anime/compare')
}

export function fetchAnimeDetail(id: number) {
  return $fetch<AnimeDetailResponse>(`/api/anime/${id}`)
}

export function fetchTrendingAnime() {
  return $fetch<AnimeTrendingResponse>('/api/anime/trending')
}

export function fetchUpcomingAnime(page = 1) {
  return $fetch<AnimeListResponse>('/api/anime/upcoming', { query: { page } })
}

export function fetchWeeklySchedule() {
  return $fetch<WeeklyScheduleResponse>('/api/anime/schedule')
}

export function fetchLatestEpisodes() {
  return $fetch<LatestEpisodesResponse>('/api/anime/latest-episodes')
}
