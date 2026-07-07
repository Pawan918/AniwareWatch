import { computed } from 'vue'
import { defineStore } from 'pinia'
import type { LatestEpisodesResponse } from '#shared/anime'
import { fetchLatestEpisodes } from '~/services/anime/api'
import { useResourceState } from './resourceState'

export const useAnimeLatestEpisodesStore = defineStore('animeLatestEpisodes', () => {
  const state = useResourceState<LatestEpisodesResponse>('Could not load the latest episodes.')

  const entries = computed(() => state.response.value?.entries ?? [])
  const fetchLatest = (options: { force?: boolean } = {}) => state.load(fetchLatestEpisodes, options)

  return { ...state, entries, fetchLatest }
})
