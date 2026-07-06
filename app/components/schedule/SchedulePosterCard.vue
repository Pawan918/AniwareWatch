<script setup lang="ts">
import type { AiringScheduleEntry } from '#shared/anime'

// Poster-style carousel card: 3:4 cover with an EP badge and a time chip over a
// bottom fade. Purely presentational — timeLabel is pre-formatted by the caller
// (which owns <ClientOnly> + useNow), so this component never touches Date and
// stays trivially SSR-safe.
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
    <div
      class="relative aspect-[3/4] overflow-hidden rounded-xl bg-stripe-cover shadow-inset-cover"
      :style="{ background: entry.anime.color || undefined }"
    >
      <NuxtImg
        v-if="entry.anime.cover"
        :src="entry.anime.cover"
        :alt="entry.anime.title"
        loading="lazy"
        width="320"
        height="427"
        quality="90"
        densities="1x"
        fit="cover"
        class="block h-full w-full object-cover"
      />
      <span
        v-else
        class="absolute inset-0 flex flex-col items-center justify-center gap-1.5 font-smono text-[10px] tracking-[2px] text-[oklch(0.66_0.03_285/0.6)]"
      ><Icon name="lucide:image-off" class="text-[18px]" /></span>

      <span class="absolute right-2 top-2 rounded-[7px] bg-am-cyan px-[7px] py-[3px] font-smono text-[12px] font-bold text-am-ink shadow-glow-cyan">
        EP {{ padEpisode(entry.episode) }}
      </span>

      <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[oklch(0.16_0.025_285/0.85)] to-transparent px-2 pb-2 pt-7">
        <BaseBadge :tone="timeTone" icon="lucide:clock">{{ timeLabel }}</BaseBadge>
      </div>
    </div>

    <div class="mt-2 truncate text-[13px] font-bold leading-[1.25]">{{ entry.anime.title }}</div>
    <div class="truncate font-jp text-[10px] text-am-text3">{{ entry.anime.native }}</div>
  </NuxtLink>
</template>
