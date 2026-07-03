import { defineStore } from 'pinia'
import type { AnimeCard, AnimeTrendingResponse } from '#shared/anime'
import { fetchTrendingAnime } from '~/services/anime/api'
import { runAsyncState } from '~/utils/asyncState'

export const useAnimeTrendingStore = defineStore('animeTrending', {
  state: () => ({
    response: null as AnimeTrendingResponse | null,
    loading: false,
    error: null as string | null
  }),
  getters: {
    items: state => state.response?.items ?? [] as AnimeCard[],
    isFallback: state => state.response?.source === 'fallback'
  },
  actions: {
    async fetchTrending(options: { force?: boolean } = {}) {
      this.error = null
      if (!options.force && this.response) return this.response

      return runAsyncState(this, 'Could not load trending anime.', async () => {
        const response = await fetchTrendingAnime()
        this.response = response
        return response
      })
    }
  }
})
