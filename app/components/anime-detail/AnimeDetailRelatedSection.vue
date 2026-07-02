<script setup lang="ts">
import type { RelatedItem } from '#shared/anime'

defineProps<{
  related: RelatedItem[]
  relatedLabel: string
  relatedBadge: (metarank: number | null) => string
}>()
</script>

<template>
  <AnimeDetailSection :divider="false">
    <BaseSectionHeader icon="lucide:sparkles" :meta="`${relatedLabel} · community picks`">You Might Also Like</BaseSectionHeader>
    <Carousel>
      <NuxtLink v-for="r in related" :key="r.id" :to="`/anime/${r.id}`" class="block w-[150px] flex-none snap-start">
        <div class="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-stripe-more" :style="{ background: r.color || undefined }">
          <NuxtImg v-if="r.cover" :src="r.cover" :alt="r.title" loading="lazy" fit="cover" class="h-full w-full object-cover" />
          <span v-if="r.metarank != null" class="absolute right-1.5 top-1.5 rounded-[5px] px-[5px] py-0.5 font-smono text-[10px] font-bold text-am-ink" :style="{ background: relatedBadge(r.metarank) }">{{ r.metarank }}</span>
        </div>
        <div class="mt-1.5 line-clamp-2 text-[11.5px] font-bold leading-[1.2]">{{ r.title }}</div>
      </NuxtLink>
    </Carousel>
  </AnimeDetailSection>
</template>
