<script setup lang="ts">
import type { AiringScheduleEntry } from '#shared/anime'

// Poster-style carousel card: 3:4 cover with an EP badge and a time chip over a
// bottom fade. Purely presentational — timeLabel is pre-formatted by the caller
// (which owns useNow), so this component never touches Date. The label is
// clock-derived only, so it SSRs; data-allow-mismatch lets the client text win
// when a cached render has drifted.
withDefaults(defineProps<{
  entry: AiringScheduleEntry
  timeLabel: string
  timeTone?: 'cyan' | 'neutral'
}>(), { timeTone: 'cyan' })
</script>

<template>
  <!-- Width comes from the caller: carousels wrap in fixed-width snap items, grids
       let cells size it. -->
  <NuxtLink
    :to="watchRoute(entry.anime.id, entry.anime.title, entry.episode)"
    class="group block transition-transform duration-200 hover:-translate-y-1"
  >
    <AnimeCover
      :src="entry.anime.cover"
      :alt="entry.anime.title"
      :color="entry.anime.color"
      width="320"
      height="427"
      quality="90"
      densities="1x"
      fallback="icon"
      class="aspect-[3/4] overflow-hidden rounded-xl bg-stripe-cover shadow-inset-cover"
    >
      <CoverBadge tone="cyan" class="absolute right-2 top-2">
        EP {{ padEpisode(entry.episode) }}
      </CoverBadge>

      <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[oklch(0.16_0.025_285/0.85)] to-transparent px-2 pb-2 pt-7">
        <BaseBadge :tone="timeTone" icon="lucide:clock"><span data-allow-mismatch="text">{{ timeLabel }}</span></BaseBadge>
      </div>
    </AnimeCover>

    <div class="mt-2 truncate text-[13px] font-bold leading-[1.25]" :title="entry.anime.title">{{ entry.anime.title }}</div>
    <div class="truncate font-jp text-[10px] text-am-text3" :title="entry.anime.native">{{ entry.anime.native }}</div>
  </NuxtLink>
</template>
