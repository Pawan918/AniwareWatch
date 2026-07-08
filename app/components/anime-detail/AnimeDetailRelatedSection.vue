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
        <AnimeCover :src="r.cover" :alt="r.title" :color="r.color" class="aspect-[3/4] overflow-hidden rounded-[10px] bg-stripe-more">
          <CoverBadge v-if="r.metarank != null" size="xs" class="absolute right-1.5 top-1.5" :style="{ background: relatedBadge(r.metarank) }">{{ r.metarank }}</CoverBadge>
        </AnimeCover>
        <div class="mt-1.5 line-clamp-2 text-[11.5px] font-bold leading-[1.2]" :title="r.title">{{ r.title }}</div>
      </NuxtLink>
    </Carousel>
  </AnimeDetailSection>
</template>
