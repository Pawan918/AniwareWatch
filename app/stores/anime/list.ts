import { defineStore } from 'pinia'
import type { AnimeCard, AnimeListQuery, AnimeListResponse, NormalizedListQuery } from '#shared/anime'
import { normalizeListQuery } from '#shared/anime'
import { fetchAnimeList } from '~/services/anime/animeApi'
import { runAsyncState } from '~/utils/asyncState'

type FetchListParams = AnimeListQuery & { force?: boolean }

function listKey(query: NormalizedListQuery) {
  return `${query.genre}:${query.dir}:${query.page}`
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
    cards: state => state.cache[listKey(state.query)]?.items ?? [] as AnimeCard[],
    isFallback: state => state.cache[listKey(state.query)]?.source === 'fallback'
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
    async setGenre(genre: string) {
      return await this.fetchList({ genre, page: 1 })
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
