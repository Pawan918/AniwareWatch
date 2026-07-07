import { computed } from 'vue'
import { defineStore } from 'pinia'
import type { AnimeListResponse } from '#shared/anime'
import { fetchUpcomingAnime } from '~/services/anime/api'
import { useResourceState } from './resourceState'

export const useAnimeUpcomingStore = defineStore('animeUpcoming', () => {
  const state = useResourceState<AnimeListResponse>('Could not load upcoming anime.')

  const items = computed(() => state.response.value?.items ?? [])
  // The cached response only counts when it's the requested page.
  const fetchUpcoming = (page = 1, options: { force?: boolean } = {}) =>
    state.load(() => fetchUpcomingAnime(page), { ...options, isFresh: cached => cached.page === page })

  return { ...state, items, fetchUpcoming }
})
