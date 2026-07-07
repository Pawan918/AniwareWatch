import { computed } from 'vue'
import { defineStore } from 'pinia'
import type { AnimeTrendingResponse } from '#shared/anime'
import { fetchTrendingAnime } from '~/services/anime/api'
import { useResourceState } from './resourceState'

export const useAnimeTrendingStore = defineStore('animeTrending', () => {
  const state = useResourceState<AnimeTrendingResponse>('Could not load trending anime.')

  const items = computed(() => state.response.value?.items ?? [])
  const fetchTrending = (options: { force?: boolean } = {}) => state.load(fetchTrendingAnime, options)

  return { ...state, items, fetchTrending }
})
