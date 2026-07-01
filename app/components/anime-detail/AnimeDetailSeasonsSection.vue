<script setup lang="ts">
import { computed } from 'vue'
import type { AnimeSeason } from '#shared/anime'

const props = defineProps<{ seasons: AnimeSeason[] }>()

const groups = computed(() => {
  const f = (s: AnimeSeason) => s.format ?? ''
  return [
    { label: 'Series',         items: props.seasons.filter(s => ['TV', 'TV_SHORT', 'ONA', ''].includes(f(s))) },
    { label: 'Movies',         items: props.seasons.filter(s => f(s) === 'MOVIE') },
    { label: 'OVA & Specials', items: props.seasons.filter(s => ['OVA', 'SPECIAL', 'MUSIC'].includes(f(s))) },
  ].filter(g => g.items.length > 0)
})
</script>

<template>
  <DetailSection>
    <SectionHeader icon="lucide:layers" title="Seasons" :meta="`${seasons.length} entries`" />

    <div class="space-y-5">
      <div v-for="group in groups" :key="group.label">
        <div
          v-if="groups.length > 1"
          class="mb-3 font-smono text-[10px] font-bold uppercase tracking-widest text-am-text3"
        >{{ group.label }}</div>

        <div class="grid grid-cols-2 gap-3 max-[760px]:grid-cols-1">
          <NuxtLink
            v-for="(season, index) in group.items"
            :key="season.id"
            :to="`/anime/${season.id}`"
            class="group flex min-h-[132px] overflow-hidden rounded-[14px] border border-[oklch(0.42_0.05_285/0.22)] bg-am-tile transition hover:border-am-cyan"
          >
            <div class="relative h-[132px] w-[88px] flex-none" :style="{ background: season.color || undefined }">
              <NuxtImg v-if="season.cover" :src="season.cover" :alt="season.title" loading="lazy" width="176" height="264" fit="cover" class="h-full w-full object-cover" />
              <span v-else class="absolute inset-0 flex items-center justify-center font-smono text-[10px] text-am-text3">No cover</span>
              <span class="absolute left-1.5 top-1.5 rounded-[6px] bg-am-bg/80 px-1.5 py-0.5 font-smono text-[10px] font-bold text-am-cyan">{{ index + 1 }}</span>
            </div>

            <div class="min-w-0 flex-1 px-3 py-2.5">
              <div class="flex items-start justify-between gap-2">
                <h3 class="line-clamp-2 text-[14px] font-bold leading-[1.2] text-am-text">{{ season.title }}</h3>
                <span v-if="season.metarank != null" class="flex-none rounded-[6px] bg-am-green px-1.5 py-0.5 font-smono text-[10px] font-bold text-am-ink">{{ season.metarank }}</span>
              </div>
              <div v-if="season.native" class="mt-1 truncate font-jp text-[10px] text-am-text3">{{ season.native }}</div>

              <div class="mt-2 flex flex-wrap gap-1.5 font-smono text-[10px] leading-none text-am-text3">
                <span class="rounded-full bg-am-tile2 px-2 py-1">{{ season.relation }}</span>
                <span v-if="season.startDate" class="rounded-full bg-am-tile2 px-2 py-1">{{ season.startDate }}</span>
                <span class="rounded-full bg-am-tile2 px-2 py-1">{{ season.statusLabel }}</span>
              </div>

              <div class="mt-2 flex items-center gap-1.5 font-smono text-[11px] text-am-cyan">
                <Icon name="lucide:clock" class="text-[12px]" />{{ season.episodeProgress }}
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </div>
  </DetailSection>
</template>
