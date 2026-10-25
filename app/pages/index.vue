<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { formatResultCount, KNOWN_GENRES } from '#shared/anime'
import { useAnimeLatestEpisodesStore } from '~/stores/anime/latestEpisodes'
import { useAnimeListStore } from '~/stores/anime/list'
import { useAnimeScheduleStore } from '~/stores/anime/schedule'
import { useAnimeTrendingStore } from '~/stores/anime/trending'

const genres = [...KNOWN_GENRES]
// Shared by the skeleton and the loaded grid so the two can never drift apart.
const CARD_GRID = 'grid grid-cols-4 gap-[18px] max-[960px]:grid-cols-3 max-[720px]:grid-cols-2 max-[540px]:grid-cols-1'
const animeList = useAnimeListStore()
const trending = useAnimeTrendingStore()
const schedule = useAnimeScheduleStore()
const latestEpisodes = useAnimeLatestEpisodesStore()

// Independent sections: allSettled so SSR awaits every fetch and a single failure
// leaves the others fully rendered. Each store keeps its own loading/error, and each
// section surfaces its own error+refresh via <AsyncSection> — never rejects here.
// Only what the server actually renders is awaited: browse grid, hero and the
// Latest Episodes grid. The weekly schedule — the slowest fetch (up to 8 paginated
// AniList calls on a cold cache) — only feeds the <ClientOnly> Airing Today aside,
// so it's kicked off client-side without blocking first paint or bloating the
// payload. The setup-scope call sets loading synchronously, so the aside hydrates
// straight into its skeleton; the branch is compiled out of the server pass.
await Promise.allSettled([
  animeList.fetchList(),
  trending.fetchTrending(),
  latestEpisodes.fetchLatest()
])

if (import.meta.client) {
  schedule.fetchWeek().catch(() => {})
}

const { query, data, cards, loading, error } = storeToRefs(animeList)
const selectedGenres = computed(() => query.value.genres)
const selectedLabel = computed(() => selectedGenres.value.length ? selectedGenres.value.join(' · ') : 'All')
const sortDir = computed(() => query.value.dir)
const page = computed(() => query.value.page)
const resultsLabel = computed(() => formatResultCount(data.value?.total ?? cards.value.length))

async function applyGenres(gs: string[]) {
  try {
    await animeList.setGenres(gs)
  } catch {
    // Error state is rendered by the template.
  }
}
async function toggleSort() {
  try {
    await animeList.toggleSort()
  } catch {
    // Error state is rendered by the template.
  }
}
async function onPageChange(p: number) {
  try {
    await animeList.setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch {
    // Error state is rendered by the template.
  }
}

useHead({ title: 'Animeter — anime ratings, by genre' })
</script>

<template>
  <div>
    <HomeHeroBanner />

    <!-- What's-happening band: Latest Episodes beside the Airing Today aside. -->
    <div class="mt-[26px] grid grid-cols-[minmax(0,1fr)_340px] items-start gap-[24px] max-[960px]:grid-cols-1">
      <div class="min-w-0">
        <BaseSectionHeader icon="lucide:tv-minimal-play" title="Latest Episodes">
          <template #meta>
            <NuxtLink to="/schedule#latest" class="inline-flex items-center gap-1 text-am-cyan hover:underline">See all <Icon name="lucide:arrow-right" /></NuxtLink>
          </template>
        </BaseSectionHeader>
        <ScheduleLatestGrid :limit="24" />
      </div>

      <aside>
        <BaseSectionHeader icon="lucide:calendar-clock" title="Airing Today">
          <template #meta>
            <NuxtLink to="/schedule#week" class="inline-flex items-center gap-1 text-am-cyan hover:underline">Full schedule <Icon name="lucide:arrow-right" /></NuxtLink>
          </template>
        </BaseSectionHeader>
        <div class="max-h-[540px] overflow-y-auto pr-1">
          <ScheduleAiringTodayList :limit="20" />
        </div>
      </aside>
    </div>

    <!-- Top Rated: its own full-width browse section. `id` is the header's
         Genres nav anchor; scroll-mt clears the sticky header. -->
    <section id="genres" class="mt-[34px] scroll-mt-[90px]">
      <AnimeListGenreChips
        :genres="genres"
        :selected="selectedGenres"
        :sort-dir="sortDir"
        @apply="applyGenres"
        @toggle-sort="toggleSort"
      />

      <div class="mb-[18px] mt-[22px] flex items-baseline justify-between font-grotesk">
        <div class="text-[18px] font-bold">
          Top Rated · <span class="text-am-cyan">{{ selectedLabel }}</span>
        </div>
        <span class="font-smono text-[12px] text-am-text3">
          <template v-if="loading"><Icon name="lucide:loader-circle" class="mr-1 animate-spin" />loading…</template>
          <template v-else>hover a card <Icon name="lucide:chevron-down" /> · {{ resultsLabel }} results</template>
        </span>
      </div>

      <AsyncSection
        :loading="loading"
        :error="error"
        :empty="!cards.length"
        error-text="Couldn't load titles right now."
        @retry="() => animeList.fetchList({ force: true }).catch(() => {})"
      >
        <template #loading>
          <div :class="CARD_GRID">
            <div
              v-for="n in 8"
              :key="n"
              class="aspect-[3/4] animate-amShimmer rounded-xl bg-[linear-gradient(100deg,oklch(0.22_0.03_288)_30%,oklch(0.27_0.04_288)_50%,oklch(0.22_0.03_288)_70%)] bg-[length:200%_100%]"
            />
          </div>
        </template>

        <template #empty>
          <BaseEmptyState icon="lucide:search-x" tone="muted" size="md" class="py-[60px]">
            No anime available for <strong>{{ selectedLabel }}</strong> — try different genres.
          </BaseEmptyState>
        </template>

        <div class="grid grid-cols-4 gap-[18px] max-[960px]:grid-cols-3 max-[720px]:grid-cols-2 max-[540px]:grid-cols-1">
          <AnimeListCard v-for="card in cards" :key="card.id" :card="card" />
        </div>
        <Pagination
          :page="data?.page ?? page"
          :per-page="data?.perPage ?? 12"
          :total="data?.total ?? 0"
          :last-page="data?.lastPage ?? 1"
          :has-next-page="data?.hasNextPage"
          @change="onPageChange"
        />
      </AsyncSection>
    </section>
  </div>
</template>
