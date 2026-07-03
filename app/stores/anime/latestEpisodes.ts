import { defineStore } from 'pinia'
import type { AiringScheduleEntry, LatestEpisodesResponse } from '#shared/anime'
import { fetchLatestEpisodes } from '~/services/anime/api'
import { runAsyncState } from '~/utils/asyncState'

export const useAnimeLatestEpisodesStore = defineStore('animeLatestEpisodes', {
  state: () => ({
    response: null as LatestEpisodesResponse | null,
    loading: false,
    error: null as string | null
  }),
  getters: {
    entries: state => state.response?.entries ?? [] as AiringScheduleEntry[],
    isFallback: state => state.response?.source === 'fallback'
  },
  actions: {
    async fetchLatest(options: { force?: boolean } = {}) {
      this.error = null
      if (!options.force && this.response) return this.response

      return runAsyncState(this, 'Could not load the latest episodes.', async () => {
        const response = await fetchLatestEpisodes()
        this.response = response
        return response
      })
    }
  }
})
