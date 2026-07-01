import { defineStore } from 'pinia'
import type { AnimeCompareResponse, CompareRow } from '#shared/anime'
import { fetchAnimeCompare } from '~/services/anime/animeApi'
import { runAsyncState } from '~/utils/asyncState'

export const useAnimeCompareStore = defineStore('animeCompare', {
  state: () => ({
    response: null as AnimeCompareResponse | null,
    loading: false,
    error: null as string | null
  }),
  getters: {
    rows: state => state.response?.rows ?? [] as CompareRow[],
    isFallback: state => state.response?.source === 'fallback'
  },
  actions: {
    async fetchCompare(options: { force?: boolean } = {}) {
      this.error = null
      if (!options.force && this.response) return this.response

      return runAsyncState(this, 'Could not load comparison rankings.', async () => {
        const response = await fetchAnimeCompare()
        this.response = response
        return response
      })
    }
  }
})
