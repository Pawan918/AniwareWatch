import { defineStore } from 'pinia'
import type { AnimeCard, AnimeListQuery, AnimeListResponse, NormalizedListQuery } from '#shared/anime'
import { genresKey, normalizeListQuery } from '#shared/anime'
import { fetchAnimeList } from '~/services/anime/api'
import { runAsyncState } from '~/utils/asyncState'

type FetchListParams = AnimeListQuery & { force?: boolean }

function listKey(query: NormalizedListQuery) {
  return `${genresKey(query.genres)}:${query.dir}:${query.page}`
}

export const useAnimeListStore = defineStore('animeList', {
  state: () => ({
    query: normalizeListQuery(),
    cache: {} as Record<string, AnimeListResponse>,
    loading: false,
    error: null as string | null
  }),
  getters: {
    currentKey: state => listKey(state.query),
    data: state => state.cache[listKey(state.query)] ?? null,
    cards: state => state.cache[listKey(state.query)]?.items ?? [] as AnimeCard[]
  },
  actions: {
    async fetchList(params: FetchListParams = {}) {
      const { force = false, ...queryParams } = params
      const query = normalizeListQuery({ ...this.query, ...queryParams })
      const key = listKey(query)

      this.query = query
      this.error = null

      if (!force && this.cache[key]) return this.cache[key]

      return runAsyncState(this, 'Could not load anime titles.', async () => {
        const data = await fetchAnimeList(query)
        this.cache[key] = data
        return data
      })
    },
    // Replaces the whole selection at once (the popup applies on OK, not per chip).
    async setGenres(genres: string[]) {
      return await this.fetchList({ genres, page: 1 })
    },
    async setPage(page: number) {
      return await this.fetchList({ page })
    },
    async toggleSort() {
      return await this.fetchList({
        dir: this.query.dir === 'desc' ? 'asc' : 'desc',
        page: 1
      })
    }
  }
})
