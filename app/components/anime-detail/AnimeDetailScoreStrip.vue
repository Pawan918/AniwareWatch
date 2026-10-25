<script setup lang="ts">
import type { AnimeDetail } from '#shared/anime'
import type { AnimeScoreCard } from '~/composables/anime-detail/useAnimeDetailPresentation'

defineProps<{
  detail: AnimeDetail
  ringColor: string
  scoreCards: AnimeScoreCard[]
}>()
</script>

<template>
  <AnimeDetailSection>
    <div class="flex flex-wrap items-center gap-[18px]">
      <div class="flex items-center gap-[15px] border-r border-am-line pr-5 max-[640px]:border-r-0 max-[640px]:pr-0">
        <MetaRankRing :score="detail.metarank" :color="ringColor" />
        <div>
          <div class="flex items-center gap-1.5 text-[13px] text-[oklch(0.7_0.03_290)]"><Icon name="lucide:gauge" />MetaRank</div>
          <div class="text-[16px] font-bold text-am-text">{{ detail.mrLabel }}</div>
          <div class="mt-[3px] font-smono text-[11px] text-am-text3">{{ detail.favouritesStr }} favorites</div>
          <!-- Library entry point — client-only (reads localStorage state). -->
          <ClientOnly>
            <LibraryAddButton :anime="detail" class="mt-2" />
          </ClientOnly>
        </div>
      </div>
      <div class="flex min-w-[280px] flex-1 gap-[13px]">
        <BaseCard v-for="c in scoreCards" :key="c.label" class="flex-1 px-[14px] py-[13px]">
          <div class="flex items-center gap-1.5 font-smono text-[10px] tracking-[1px] text-[oklch(0.65_0.03_290)]"><Icon :name="c.icon" :style="{ color: c.color }" />{{ c.label }}</div>
          <div class="mb-[7px] mt-0.5 text-[25px] font-bold" :style="{ color: c.color }">
            {{ c.val }}<span class="text-[13px]">{{ c.unit }}</span>
          </div>
          <RatingBar :width="c.width" :color="c.color" />
        </BaseCard>
      </div>
    </div>
  </AnimeDetailSection>
</template>
