<script setup lang="ts">
import { computed } from 'vue'
import type { AnimeCard } from '#shared/anime'

const props = defineProps<{ card: AnimeCard }>()

// AniList has no scores for unreleased titles (metarank 0 ⇔ null averageScore) —
// swap the score badge/rows for a premiere date instead of rendering "0" / "0%".
const unrated = computed(() => !props.card.metarank)

function statusDotClass(tone: AnimeCard['statusTone']) {
  switch (tone) {
    case 'airing': return 'text-am-cyan'
    case 'finished': return 'text-am-green'
    case 'upcoming': return 'text-am-amber'
    case 'paused': return 'text-am-magenta'
    default: return 'text-am-text3'
  }
}
</script>

<template>
  <NuxtLink
    :to="`/anime/${card.id}`"
    class="group relative z-[1] block transition-transform duration-200 hover:z-40 hover:-translate-y-1"
  >
    <div class="flex flex-col gap-2">
      <div
        class="relative aspect-[3/4] overflow-hidden rounded-xl bg-stripe-cover shadow-inset-cover"
        :style="{ background: card.color || undefined }"
      >
        <!-- AniList cover (extraLarge) tops out at ~460px wide; densities="1x" avoids the
             2x srcset requesting an over-spec size that IPX can't upscale (it returned a
             degraded ~230px). 460px @ q90 is the sharpest the source allows for this ~365px card. -->
        <NuxtImg
          v-if="card.cover"
          :src="card.cover"
          :alt="card.title"
          loading="lazy"
          width="460"
          height="613"
          quality="90"
          densities="1x"
          fit="cover"
          class="block h-full w-full object-cover"
        />
        <span
          v-else
          class="absolute inset-0 flex flex-col items-center justify-center gap-1.5 font-smono text-[10px] tracking-[2px] text-[oklch(0.66_0.03_285/0.6)]"
        ><Icon name="lucide:image-off" class="text-[20px]" />COVER ART</span>
        <span v-if="!unrated" class="absolute right-2 top-2 rounded-[7px] bg-am-green px-[7px] py-[3px] font-smono text-[12px] font-bold text-am-ink shadow-glow-green">{{ card.metarank }}</span>
        <span v-else-if="card.premiereStr" class="absolute right-2 top-2 rounded-[7px] bg-am-amber px-[7px] py-[3px] font-smono text-[12px] font-bold text-am-ink shadow-glow-amber">{{ card.premiereStr }}</span>
      </div>
      <div class="text-[13.5px] font-bold leading-[1.25] text-am-text">{{ card.title }}</div>
      <div class="-mt-[5px] font-jp text-[10.5px] text-am-text3">{{ card.native }}</div>
      <div v-if="!unrated" class="mt-px flex gap-[13px] font-smono text-[11px]">
        <span class="inline-flex items-center gap-1 text-am-magenta"><Icon name="lucide:pen-tool" /> {{ card.criticsStr }}</span>
        <span class="inline-flex items-center gap-1 text-am-cyan"><Icon name="lucide:star" /> {{ card.audienceStr }}</span>
      </div>
      <div v-else class="mt-px">
        <BaseBadge tone="amber" icon="lucide:calendar">Premieres {{ card.premiereStr ?? 'TBA' }}</BaseBadge>
      </div>
      <div class="-mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-smono text-[10.5px] leading-tight text-am-text3">
        <span class="inline-flex items-center gap-1"><Icon name="lucide:clock" class="text-[11px]" />{{ card.episodeCount }}</span>
        <span v-if="card.episodeStatus" class="inline-flex items-center gap-1">
          <Icon name="lucide:circle" class="text-[7px]" :class="statusDotClass(card.statusTone)" />{{ card.episodeStatus }}
        </span>
      </div>
    </div>

    <!-- hover-expand overlay -->
    <div
      class="pointer-events-none invisible absolute -top-[14px] left-1/2 z-[60] w-[298px] -translate-x-1/2 scale-[0.97] overflow-hidden rounded-2xl border border-[oklch(0.55_0.1_285/0.4)] bg-am-surface opacity-0 shadow-pop transition-[opacity,transform] duration-150 group-hover:visible group-hover:scale-100 group-hover:opacity-100"
    >
      <div class="relative h-[118px] bg-stripe-pop" :style="{ background: card.color || undefined }">
        <NuxtImg v-if="card.cover" :src="card.cover" :alt="card.title" loading="lazy" fit="cover" class="block h-full w-full object-cover [object-position:center_20%]" />
        <div class="absolute inset-0 bg-fade-pop" />
        <span v-if="!unrated" class="absolute right-[9px] top-[9px] rounded-[7px] bg-am-green px-[7px] py-[3px] font-smono text-[12px] font-bold text-am-ink shadow-glow-green">{{ card.metarank }}</span>
        <span v-else-if="card.premiereStr" class="absolute right-[9px] top-[9px] rounded-[7px] bg-am-amber px-[7px] py-[3px] font-smono text-[12px] font-bold text-am-ink shadow-glow-amber">{{ card.premiereStr }}</span>
        <span
          class="absolute bottom-[9px] left-3 rounded-full border bg-[oklch(0.16_0.025_285/0.65)] px-2.5 py-[3px] text-[10px] font-bold tracking-[0.4px]"
          :style="{ color: card.accent, borderColor: card.accent }"
        >{{ card.genre }}</span>
      </div>
      <div class="px-[14px] pb-[14px] pt-[11px]">
        <div class="text-[14.5px] font-bold leading-[1.18] text-[oklch(0.97_0.01_285)]">{{ card.title }}</div>
        <div class="mt-[3px] font-jp text-[10px] text-am-text3">{{ card.native }}</div>
        <div class="mt-[7px] font-smono text-[9.5px] text-[oklch(0.58_0.03_285)]">{{ card.meta }}</div>
        <div class="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-am-text3">
          <span class="inline-flex items-center gap-1"><Icon name="lucide:clock" class="text-[11px]" />{{ card.episodeCount }}</span>
          <span v-if="card.episodeStatus" class="inline-flex items-center gap-1"><Icon name="lucide:circle" class="text-[7px]" :class="statusDotClass(card.statusTone)" />{{ card.episodeStatus }}</span>
        </div>
        <p class="mt-[9px] text-[11.5px] leading-[1.5] text-[oklch(0.8_0.02_285)]">{{ card.synopsis }}</p>
        <div class="mt-3 flex gap-[7px]">
          <div v-if="!unrated" class="flex-1 rounded-[9px] bg-am-tile2 px-1 py-[7px] text-center">
            <div class="flex items-center justify-center gap-1 font-smono text-[8px] tracking-[0.5px] text-[oklch(0.62_0.03_290)]"><Icon name="lucide:pen-tool" class="text-[9px] text-am-magenta2" />CRITICS</div>
            <div class="mt-[3px] font-smono text-[13px] font-bold text-am-magenta2">{{ card.criticsStr }}</div>
          </div>
          <div v-if="!unrated" class="flex-1 rounded-[9px] bg-am-tile2 px-1 py-[7px] text-center">
            <div class="flex items-center justify-center gap-1 font-smono text-[8px] tracking-[0.5px] text-[oklch(0.62_0.03_290)]"><Icon name="lucide:users" class="text-[9px] text-am-cyan" />AUDIENCE</div>
            <div class="mt-[3px] font-smono text-[13px] font-bold text-am-cyan">{{ card.audienceStr }}</div>
          </div>
          <div class="flex-1 rounded-[9px] bg-am-tile2 px-1 py-[7px] text-center">
            <div class="flex items-center justify-center gap-1 font-smono text-[8px] tracking-[0.5px] text-[oklch(0.62_0.03_290)]"><Icon name="lucide:heart" class="text-[9px] text-am-green" />FANS</div>
            <div class="mt-[3px] font-smono text-[13px] font-bold text-am-green">{{ card.favouritesStr }}</div>
          </div>
        </div>
        <div v-if="card.platsStr" class="mt-3 flex items-center gap-[9px]">
          <span class="inline-flex flex-none items-center gap-1 font-smono text-[8px] tracking-[1px] text-[oklch(0.58_0.03_290)]"><Icon name="lucide:tv" class="text-[10px]" />WATCH</span>
          <span class="text-[11px] font-semibold leading-[1.3] text-am-cyan">{{ card.platsStr }}</span>
        </div>
      </div>
    </div>
  </NuxtLink>
</template>
