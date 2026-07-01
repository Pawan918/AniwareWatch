import { computed, ref, watch, type Ref } from 'vue'
import type { AnimeEpisodesResponse, Band, EpisodeItem } from '#shared/anime'
import { bandValue, EPISODE_TOP_RATED_MIN, SCORE_COLORS } from '#shared/anime'

// How many rows we reveal per "Load more" click.
const REVEAL_STEP = 24

// Episode score colour (out of 5). Mirrors EPISODE_TOP_RATED_MIN so the server
// `topRated` flag and this colour agree on the top band.
const SCORE_BANDS: Band<string>[] = [
  { min: EPISODE_TOP_RATED_MIN, value: SCORE_COLORS.fans },
  { min: 3.5, value: SCORE_COLORS.audience }
]

export function episodeScoreColor(score: number | null): string {
  if (score == null) return 'oklch(0.6 0.03 285)' // muted, matches am-text3
  return bandValue(score, SCORE_BANDS, SCORE_COLORS.critics)
}

// Buffer-and-reveal pagination over the Jikan episodes endpoint. The server returns
// a full Jikan page (100 rows); we reveal REVEAL_STEP at a time from the local buffer
// and only fetch the next Jikan page once the buffer is exhausted — so ~4 "Load more"
// clicks cost a single network request, which keeps us under Jikan's rate limit.
export function useAnimeEpisodes(id: Ref<number>) {
  const buffer = ref<EpisodeItem[]>([])
  const visibleCount = ref(REVEAL_STEP)
  const jikanPage = ref(1)
  const jikanHasNext = ref(false)
  const loadingMore = ref(false)
  const unavailable = ref(false)

  // Page 1: client-only (server: false) so SSR never blocks on Jikan and there's no
  // hydration boundary to mismatch — the section body is wrapped in <ClientOnly>.
  // watch:[id] refetches when navigating between anime (the section isn't remounted).
  const { data, pending } = useLazyFetch<AnimeEpisodesResponse>(
    () => `/api/anime/${id.value}/episodes`,
    { query: { page: 1 }, watch: [id], server: false }
  )

  watch(data, (r) => {
    buffer.value = r?.episodes ?? []
    jikanPage.value = r?.page ?? 1
    jikanHasNext.value = !!r?.hasNextPage
    visibleCount.value = REVEAL_STEP
    unavailable.value = r?.source === 'unavailable'
  }, { immediate: true })

  const episodes = computed(() => buffer.value.slice(0, visibleCount.value))
  const hasMore = computed(() => visibleCount.value < buffer.value.length || jikanHasNext.value)

  async function loadMore() {
    if (loadingMore.value || !hasMore.value) return
    // Reveal from the local buffer first — no network.
    if (visibleCount.value < buffer.value.length) {
      visibleCount.value = Math.min(visibleCount.value + REVEAL_STEP, buffer.value.length)
      return
    }
    // Buffer exhausted — pull the next Jikan page and append.
    loadingMore.value = true
    try {
      const r = await $fetch<AnimeEpisodesResponse>(`/api/anime/${id.value}/episodes`, {
        query: { page: jikanPage.value + 1 }
      })
      buffer.value = [...buffer.value, ...r.episodes]
      jikanPage.value = r.page
      jikanHasNext.value = r.hasNextPage
      visibleCount.value += REVEAL_STEP
    } finally {
      loadingMore.value = false
    }
  }

  return { episodes, hasMore, loadMore, loading: pending, loadingMore, unavailable }
}
