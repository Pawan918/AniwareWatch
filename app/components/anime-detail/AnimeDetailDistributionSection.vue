<script setup lang="ts">
import type { ScoreBucket } from '#shared/anime'

defineProps<{ buckets: ScoreBucket[]; mean: number }>()
</script>

<template>
  <AnimeDetailSection>
    <BaseSectionHeader icon="lucide:chart-column" title="Score distribution" meta="user ratings · 10 → 100" />
    <ScoreDistribution :buckets="buckets" :mean="mean" />
  </AnimeDetailSection>
</template>
