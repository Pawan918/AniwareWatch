<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { WatchEpisode } from '#shared/anime'

const props = defineProps<{
  episodes: WatchEpisode[]
  pending: boolean
  // Episode requested in the URL — keeps the visible range in sync on navigation.
  episodeNumber: number
  // Episode the player actually resolved (null while loading); drives the highlight.
  selectedNumber: number | null
  episodeRoute: (episode: number) => RouteLocationRaw
}>()

const EPISODES_PER_RANGE = 100

const selectedRangeStart = ref(0)

const rangeOptions = computed(() =>
  Array.from(
    { length: Math.ceil(props.episodes.length / EPISODES_PER_RANGE) },
    (_, index) => {
      const start = index * EPISODES_PER_RANGE
      const end = Math.min(start + EPISODES_PER_RANGE, props.episodes.length)
      return {
        start,
        end,
        label: `Episodes ${start + 1}–${end}`
      }
    }
  )
)

const visibleEpisodes = computed(() =>
  props.episodes.slice(
    selectedRangeStart.value,
    selectedRangeStart.value + EPISODES_PER_RANGE
  )
)

watch([() => props.episodeNumber, () => props.episodes.length], ([episode]) => {
  selectedRangeStart.value =
    Math.floor((Number(episode) - 1) / EPISODES_PER_RANGE) * EPISODES_PER_RANGE
}, { immediate: true })
</script>

<template>
  <!-- Episode browser (sticky on desktop) -->
  <BaseCard as="section" radius="card" tone="inset" shadow class="min-w-0 p-4">
    <!-- Section header -->
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <Icon name="lucide:list-video" class="text-am-cyan" />
        <span class="font-smono text-[11px] font-bold tracking-[1px] text-am-text">EPISODES</span>
        <span
          v-if="episodes.length"
          class="rounded-full bg-[oklch(0.86_0.16_200/0.15)] px-2 py-0.5 font-smono text-[9px] text-am-cyan"
        >{{ episodes.length }}</span>
      </div>
      <label v-if="rangeOptions.length > 1" class="relative">
        <span class="sr-only">Episode range</span>
        <select
          v-model.number="selectedRangeStart"
          class="min-w-[160px] appearance-none rounded-lg border border-am-line2 bg-am-tile py-2 pl-3 pr-9 font-smono text-[11px] text-am-text outline-none transition-colors focus:border-am-cyan"
        >
          <option v-for="range in rangeOptions" :key="range.start" :value="range.start">
            {{ range.label }}
          </option>
        </select>
        <Icon name="lucide:chevron-down" class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-am-text3" />
      </label>
    </div>

    <div v-if="pending && !episodes.length" class="flex flex-col gap-2">
      <BaseSkeleton v-for="i in 8" :key="i" tone="tile" rounded="xl" class="h-11" />
    </div>

    <div v-else-if="visibleEpisodes.length" class="max-h-[520px] overflow-y-auto pr-1">
      <div class="flex flex-col gap-1.5">
        <NuxtLink
          v-for="episode in visibleEpisodes"
          :key="episode.id"
          :to="episodeRoute(episode.number)"
          class="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200"
          :class="episode.number === selectedNumber
            ? 'border-l-2 border-am-cyan bg-[oklch(0.86_0.16_200/0.15)] text-am-text shadow-glow-cyan'
            : 'bg-am-row text-am-text2 hover:bg-am-row2 hover:text-am-text'"
        >
          <span
            class="w-8 flex-none font-smono text-[11px]"
            :class="episode.number === selectedNumber ? 'text-am-cyan' : 'text-am-text3'"
          >{{ String(episode.number).padStart(2, '0') }}</span>
          <span class="min-w-0 flex-1 truncate text-[12px] font-semibold">{{ episode.title }}</span>
          <Icon
            name="lucide:play"
            class="flex-none text-[12px]"
            :class="episode.number === selectedNumber ? 'text-am-cyan' : 'text-am-text3'"
          />
        </NuxtLink>
      </div>
    </div>

    <div v-else class="rounded-xl bg-am-tile px-4 py-5 text-center font-smono text-[11px] leading-5 text-am-text3">
      No episodes returned for this title.
    </div>
  </BaseCard>
</template>
