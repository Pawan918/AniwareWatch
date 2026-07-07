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
  <AnimeDetailSection>
    <BaseSectionHeader icon="lucide:layers" title="Seasons" :meta="`${seasons.length} entries`" />

    <div class="space-y-5">
      <div v-for="group in groups" :key="group.label">
        <div
          v-if="groups.length > 1"
          class="mb-3 font-smono text-[10px] font-bold uppercase tracking-widest text-am-text3"
        >{{ group.label }}</div>

        <div class="grid grid-cols-2 gap-3 max-[760px]:grid-cols-1">
          <MediaLinkCard
            v-for="(season, index) in group.items"
            :key="season.id"
            :to="`/anime/${season.id}`"
            :title="season.title"
            :native="season.native"
            :cover="season.cover"
            :color="season.color"
            :metarank="season.metarank"
            :chips="[season.relation, season.startDate, season.statusLabel].filter(Boolean)"
            meta-icon="lucide:clock"
            :meta-text="season.episodeProgress"
          >
            <template #cover-extra>
              <span class="absolute left-1.5 top-1.5 rounded-[6px] bg-am-bg/80 px-1.5 py-0.5 font-smono text-[10px] font-bold text-am-cyan">{{ index + 1 }}</span>
            </template>
          </MediaLinkCard>
        </div>
      </div>
    </div>
  </AnimeDetailSection>
</template>
