<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { AiringScheduleEntry } from '#shared/anime'

// Rich schedule row: 60x84 cover, title/native/genre stack, countdown badge and
// air time on the right. Presentational only — labels come pre-formatted from the
// caller. `highlight` marks the next episode to air (WatchEpisodeBrowser's
// active-row treatment).
withDefaults(defineProps<{
  entry: AiringScheduleEntry
  timeLabel: string
  badgeLabel?: string
  badgeTone?: 'cyan' | 'neutral'
  highlight?: boolean
  to?: RouteLocationRaw // defaults to the anime detail page; Latest Episodes passes a /watch route
}>(), { badgeTone: 'cyan', highlight: false })
</script>

<template>
  <NuxtLink
    :to="to ?? `/anime/${entry.anime.id}`"
    class="group flex items-center gap-3.5 rounded-xl px-3.5 py-3 transition-all duration-200"
    :class="highlight
      ? 'row-active-glow'
      : 'bg-am-row hover:bg-am-row2'"
  >
    <AnimeCover
      :src="entry.anime.cover"
      :alt="entry.anime.title"
      :color="entry.anime.color"
      width="120"
      height="168"
      quality="90"
      densities="1x"
      class="h-[84px] w-[60px] flex-none overflow-hidden rounded-lg bg-stripe-cover shadow-inset-cover"
    />

    <div class="min-w-0 flex-1">
      <div class="truncate text-[13.5px] font-bold leading-[1.3]" :title="entry.anime.title">{{ entry.anime.title }}</div>
      <div class="truncate font-jp text-[10.5px] text-am-text3" :title="entry.anime.native">{{ entry.anime.native }}</div>
      <div class="mt-1.5 flex flex-wrap items-center gap-2 font-smono text-[10.5px] text-am-text3">
        <span class="font-bold text-am-cyan">EP {{ padEpisode(entry.episode) }}</span>
        <span
          class="rounded-full border px-2.5 py-[3px] text-[10px] font-bold"
          :style="{ color: entry.anime.accent, borderColor: entry.anime.accent }"
        >{{ entry.anime.genre }}</span>
      </div>
    </div>

    <div class="flex flex-none flex-col items-end gap-1.5">
      <!-- The badge is clock-derived only (countdown / "aired Xh ago"), so it SSRs
           with the client text winning on drift; the time string is viewer-timezone
           dependent, so it only renders client-side. -->
      <BaseBadge v-if="badgeLabel" :tone="badgeTone" icon="lucide:clock"><span data-allow-mismatch="text">{{ badgeLabel }}</span></BaseBadge>
      <span class="inline-flex items-center gap-1.5 font-smono text-[11px] text-am-text2">
        <ClientOnly>
          {{ timeLabel }}
          <template #fallback>&nbsp;</template>
        </ClientOnly>
        <Icon name="lucide:play" class="text-[13px] text-am-cyan opacity-0 transition-opacity group-hover:opacity-100" />
      </span>
    </div>
  </NuxtLink>
</template>
