import type { AnimeCompareResponse, AnimeDetailResponse, AnimeListQuery, AnimeListResponse, AnimeSearchResponse } from '#shared/anime'
import { normalizeListQuery } from '#shared/anime'

export function fetchAnimeList(query: AnimeListQuery = {}) {
  return $fetch<AnimeListResponse>('/api/anime/list', { query: normalizeListQuery(query) })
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
