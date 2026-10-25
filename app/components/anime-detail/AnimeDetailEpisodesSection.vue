<script setup lang="ts">
import { toRef } from 'vue'

const props = defineProps<{ id: number; title: string }>()

// Self-fetches from Jikan (AniList has no per-episode ratings). episodeScoreColor +
// useAnimeEpisodes are auto-imported from composables/anime-detail.
const { episodes, hasMore, loadMore, loading, loadingRange, unavailable, ranges, currentPage, selectPage } =
  useAnimeEpisodes(toRef(props, 'id'))

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function episodeRoute(ep: { number: number }) {
  return watchRoute(props.id, props.title, ep.number)
}

function onRangeChange(event: Event) {
  selectPage(Number((event.target as HTMLSelectElement).value))
}
</script>

<template>
  <AnimeDetailSection>
    <BaseSectionHeader icon="lucide:list-video" title="Episodes" meta="ratings · out of 5" />

    <!-- Episode ratings come from MyAnimeList client-side; ClientAsyncSection keeps
         SSR deterministic and reuses the #loading skeleton as the server fallback. -->
    <ClientAsyncSection :loading="loading" :empty="unavailable || !episodes.length">
      <template #loading>
        <div class="flex flex-col gap-2.5">
          <BaseSkeleton v-for="i in 4" :key="i" tone="row" rounded="xl" class="h-[52px]" />
        </div>
      </template>

      <template #empty>
        <p class="font-smono text-[12px] text-am-text3">
          Episode ratings are unavailable right now.
        </p>
      </template>

      <!-- Same range picker as the watch rail; one option per 100-episode Jikan page. -->
      <div v-if="ranges.length > 1" class="mb-3 flex justify-end">
        <label class="relative">
          <span class="sr-only">Episode range</span>
          <select
            :value="currentPage"
            :disabled="loadingRange"
            class="min-w-[160px] appearance-none rounded-lg border border-am-line2 bg-am-tile py-2.5 pl-3 pr-9 font-smono text-[11px] text-am-text outline-none transition-colors focus:border-am-cyan"
            @change="onRangeChange"
          >
            <option v-for="range in ranges" :key="range.page" :value="range.page">
              {{ range.label }}
            </option>
          </select>
          <Icon name="lucide:chevron-down" class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-am-text3" />
        </label>
      </div>

      <div v-if="loadingRange" class="flex flex-col gap-2.5">
        <BaseSkeleton v-for="i in 4" :key="i" tone="row" rounded="xl" class="h-[52px]" />
      </div>

      <div v-else class="flex flex-col gap-2.5">
        <NuxtLink
          v-for="ep in episodes"
          :key="ep.number"
          :to="episodeRoute(ep)"
          class="flex items-center gap-3 rounded-xl bg-am-row px-3 py-2.5 transition-colors hover:bg-am-row2"
        >
          <div class="w-9 flex-none text-center font-smono text-[12px] text-am-text3">{{ pad(ep.number) }}</div>

          <div class="min-w-0 flex-1">
            <div class="truncate text-[13px] font-bold leading-[1.3]" :title="ep.title">{{ ep.title }}</div>
            <div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span v-if="ep.airedStr" class="font-smono text-[10px] text-am-text3">{{ ep.airedStr }}</span>
              <BaseBadge v-if="ep.topRated" tone="green" icon="lucide:award">Top rated</BaseBadge>
              <BaseBadge v-if="ep.filler" tone="amber" icon="lucide:skip-forward">Filler</BaseBadge>
              <BaseBadge v-if="ep.recap" tone="neutral" icon="lucide:rotate-ccw">Recap</BaseBadge>
            </div>
          </div>

          <div class="flex-none font-smono text-[12.5px] font-bold">
            <span v-if="ep.score != null" class="inline-flex items-center gap-1" :style="{ color: episodeScoreColor(ep.score) }"><Icon name="lucide:star" /> {{ ep.score.toFixed(2) }}</span>
            <span v-else class="text-am-text3">—</span>
          </div>

          <Icon name="lucide:play" class="flex-none text-[13px] text-am-cyan" />
        </NuxtLink>
      </div>

      <div v-if="hasMore && !loadingRange" class="mt-3.5 flex justify-center">
        <BaseButton class="px-4 py-[7px]" @click="loadMore">
          Load more episodes
        </BaseButton>
      </div>
    </ClientAsyncSection>
  </AnimeDetailSection>
</template>
