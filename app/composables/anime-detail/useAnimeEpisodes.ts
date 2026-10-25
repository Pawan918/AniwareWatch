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

// Jikan serves 100 episodes per page — one page is one dropdown range.
const JIKAN_PAGE_SIZE = 100

function newestFirst(episodes: EpisodeItem[]): EpisodeItem[] {
  return [...episodes].sort((a, b) => b.number - a.number)
}

// Newest-first, range-at-a-time over the Jikan episodes endpoint. The first request
// asks for page 'last' (the newest 100); older blocks are picked from `ranges`, one
// Jikan page each. Within a block we reveal REVEAL_STEP rows per "Load more" from the
// local buffer — no network — which keeps us under Jikan's rate limit.
export function useAnimeEpisodes(id: Ref<number>) {
  const buffer = ref<EpisodeItem[]>([])
  const visibleCount = ref(REVEAL_STEP)
  const currentPage = ref(1)
  const lastPage = ref(1)
  const lastPageCount = ref(0)
  const loadingRange = ref(false)
  const unavailable = ref(false)

  // Client-only (server: false) so SSR never blocks on Jikan and there's no
  // hydration boundary to mismatch — the section body is wrapped in <ClientOnly>.
  // watch:[id] refetches when navigating between anime (the section isn't remounted).
  const { data, pending } = useLazyFetch<AnimeEpisodesResponse>(
    () => `/api/anime/${id.value}/episodes`,
    { query: { page: 'last' }, watch: [id], server: false }
  )

  watch(data, (r) => {
    buffer.value = newestFirst(r?.episodes ?? [])
    currentPage.value = r?.page ?? 1
    lastPage.value = r?.lastPage ?? 1
    // Only the last page can be short; if the server fell back to page 1, assume full.
    lastPageCount.value = r && r.page === r.lastPage ? r.episodes.length : JIKAN_PAGE_SIZE
    visibleCount.value = REVEAL_STEP
    unavailable.value = r?.source === 'unavailable'
  }, { immediate: true })

  const episodes = computed(() => buffer.value.slice(0, visibleCount.value))
  const hasMore = computed(() => visibleCount.value < buffer.value.length)

  // Newest range first. Empty for single-page titles (no dropdown needed).
  const ranges = computed(() => {
    if (lastPage.value <= 1) return []
    return Array.from({ length: lastPage.value }, (_, i) => {
      const page = lastPage.value - i
      const start = (page - 1) * JIKAN_PAGE_SIZE + 1
      const end = page === lastPage.value ? start - 1 + lastPageCount.value : page * JIKAN_PAGE_SIZE
      return { page, label: `Episodes ${start}–${end}` }
    })
  })

  function loadMore() {
    if (hasMore.value) {
      visibleCount.value = Math.min(visibleCount.value + REVEAL_STEP, buffer.value.length)
    }
  }

  async function selectPage(page: number) {
    if (loadingRange.value || page === currentPage.value) return
    const previous = currentPage.value
    currentPage.value = page
    loadingRange.value = true
    try {
      const r = await $fetch<AnimeEpisodesResponse>(`/api/anime/${id.value}/episodes`, {
        query: { page }
      })
      // A page that can't be served comes back 'unavailable' — keep the current block.
      if (r.source === 'unavailable') throw new Error('episode range unavailable')
      buffer.value = newestFirst(r.episodes)
      visibleCount.value = REVEAL_STEP
    } catch {
      currentPage.value = previous
    } finally {
      loadingRange.value = false
    }
  }

  return { episodes, hasMore, loadMore, loading: pending, loadingRange, unavailable, ranges, currentPage, selectPage }
}
