import { computed } from 'vue'
import { defineStore } from 'pinia'
import type { AnimeCompareResponse } from '#shared/anime'
import { fetchAnimeCompare } from '~/services/anime/api'
import { useResourceState } from './resourceState'

export const useAnimeCompareStore = defineStore('animeCompare', () => {
  const state = useResourceState<AnimeCompareResponse>('Could not load comparison rankings.')

  const rows = computed(() => state.response.value?.rows ?? [])
  const fetchCompare = (options: { force?: boolean } = {}) => state.load(fetchAnimeCompare, options)

  return { ...state, rows, fetchCompare }
})
