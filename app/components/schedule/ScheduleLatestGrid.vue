<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAnimeLatestEpisodesStore } from '~/stores/anime/latestEpisodes'

// Two-row horizontal poster carousel of recently-aired episodes, newest first
// (home main column). Arrow buttons — always shown — page the rows left/right.
// Ago-labels derive from airingAt against the reactive clock, never from AniList's
// timeUntilAiring, which goes stale under the server response cache.
const props = withDefaults(defineProps<{ limit?: number }>(), { limit: 24 })

const store = useAnimeLatestEpisodesStore()
const now = useNow(60_000)

const items = computed(() => store.entries.slice(0, props.limit))

const scroller = ref<HTMLElement | null>(null)

function page(dir: 1 | -1) {
  const el = scroller.value
  if (!el) return
  el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
}
</script>

<template>
  <ClientOnly>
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

      <div class="relative">
        <div
          ref="scroller"
          class="grid grid-flow-col grid-rows-2 auto-cols-[150px] gap-x-[14px] gap-y-[16px] overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <SchedulePosterCard
            v-for="entry in items"
            :key="entry.id"
            :entry="entry"
            :time-label="agoLabel(entry.airingAt, now)"
            time-tone="neutral"
            class="snap-start"
          />
        </div>

        <button
          type="button"
          aria-label="Previous episodes"
          class="absolute left-1.5 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-am-line2 bg-[oklch(0.2_0.03_290/0.7)] text-am-cyan shadow-card backdrop-blur-sm transition hover:bg-[oklch(0.2_0.03_290/0.85)] hover:shadow-glow-cyan"
          @click="page(-1)"
        >
          <Icon name="lucide:chevron-left" class="text-[18px]" />
        </button>
        <button
          type="button"
          aria-label="Next episodes"
          class="absolute right-1.5 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-am-line2 bg-[oklch(0.2_0.03_290/0.7)] text-am-cyan shadow-card backdrop-blur-sm transition hover:bg-[oklch(0.2_0.03_290/0.85)] hover:shadow-glow-cyan"
          @click="page(1)"
        >
          <Icon name="lucide:chevron-right" class="text-[18px]" />
        </button>
      </div>
    </AsyncSection>

    <template #fallback>
      <div class="grid grid-flow-col grid-rows-2 auto-cols-[150px] gap-x-[14px] gap-y-[16px] overflow-hidden">
        <BaseSkeleton v-for="n in 10" :key="n" tone="row" rounded="xl" class="aspect-[3/4]" />
      </div>
    </template>
  </ClientOnly>
</template>
