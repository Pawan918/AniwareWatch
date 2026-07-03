import { defineStore } from 'pinia'
import type { AnimeCard, AnimeListResponse } from '#shared/anime'
import { fetchUpcomingAnime } from '~/services/anime/api'
import { runAsyncState } from '~/utils/asyncState'

export const useAnimeUpcomingStore = defineStore('animeUpcoming', {
  state: () => ({
    response: null as AnimeListResponse | null,
    loading: false,
    error: null as string | null
  }),
  getters: {
    items: state => state.response?.items ?? [] as AnimeCard[],
    isFallback: state => state.response?.source === 'fallback'
  },
  actions: {
    async fetchUpcoming(page = 1, options: { force?: boolean } = {}) {
      this.error = null
      if (!options.force && this.response?.page === page) return this.response

      return runAsyncState(this, 'Could not load upcoming anime.', async () => {
        const response = await fetchUpcomingAnime(page)
        this.response = response
        return response
      })
    }
  }
})
