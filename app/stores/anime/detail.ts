import { defineStore } from 'pinia'
import type { AnimeDetail, AnimeDetailResponse } from '#shared/anime'
import { fetchAnimeDetail } from '~/services/anime/animeApi'
import { runAsyncState } from '~/utils/asyncState'

export const useAnimeDetailStore = defineStore('animeDetail', {
  state: () => ({
    currentId: null as number | null,
    cache: {} as Record<number, AnimeDetailResponse>,
    loading: false,
    error: null as string | null
  }),
  getters: {
    data: state => state.currentId == null ? null : state.cache[state.currentId] ?? null,
    detail: state => state.currentId == null ? null : state.cache[state.currentId]?.detail ?? null as AnimeDetail | null,
    isFallback: state => state.currentId != null && state.cache[state.currentId]?.source === 'fallback'
  },
  actions: {
    async fetchDetail(id: number, options: { force?: boolean } = {}) {
      const animeId = Number(id)
      if (!Number.isFinite(animeId)) {
        const error = new Error('Invalid anime id')
        this.error = error.message
        throw error
      }

      this.currentId = animeId
      this.error = null

      if (!options.force && this.cache[animeId]) return this.cache[animeId]

      return runAsyncState(this, 'Could not load anime detail.', async () => {
        const response = await fetchAnimeDetail(animeId)
        this.cache[animeId] = response
        return response
      })
    }
  }
})
