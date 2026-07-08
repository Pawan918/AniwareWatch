<script setup lang="ts">
import { computed } from 'vue'
import { useAnimeLatestEpisodesStore } from '~/stores/anime/latestEpisodes'

// Two-row horizontal poster carousel of recently-aired episodes, newest first
// (home main column). Arrow buttons page the rows left/right and dim/disable at
// the edges (Carousel tracks scroll position).
// Ago-labels derive from airingAt against the reactive clock, never from AniList's
// timeUntilAiring, which goes stale under the server response cache. Entry order is
// deterministic (absolute airingAt), so the grid server-renders; the ago-labels
// self-correct on hydration (data-allow-mismatch in SchedulePosterCard).
const props = withDefaults(defineProps<{ limit?: number }>(), { limit: 24 })

const store = useAnimeLatestEpisodesStore()
const now = useNow(60_000)

const items = computed(() => store.entries.slice(0, props.limit))
</script>

<template>
  <AsyncSection
    :loading="store.loading"
    :error="store.error"
    :empty="!items.length"
    error-text="Couldn't load recent episodes."
    @retry="() => store.fetchLatest({ force: true }).catch(() => {})"
  >
    <template #loading>
      <div class="grid grid-flow-col grid-rows-2 auto-cols-[150px] gap-x-[14px] gap-y-[16px] overflow-hidden">
        <BaseSkeleton v-for="n in 10" :key="n" tone="row" rounded="xl" class="aspect-[3/4]" />
      </div>
    </template>

    <template #empty>
      <BaseEmptyState icon="lucide:tv-minimal-play" size="sm" class="py-[24px]">
        No recent episodes to show right now.
      </BaseEmptyState>
    </template>

    <Carousel
      variant="cyan"
      :edge-fade="false"
      :scroll-ratio="0.85"
      track-class="grid grid-flow-col grid-rows-2 auto-cols-[150px] gap-x-[14px] gap-y-[16px]"
      prev-label="Previous episodes"
      next-label="Next episodes"
    >
      <SchedulePosterCard
        v-for="entry in items"
        :key="entry.id"
        :entry="entry"
        :time-label="agoLabel(entry.airingAt, now)"
        time-tone="neutral"
        class="snap-start"
      />
    </Carousel>
  </AsyncSection>
</template>
