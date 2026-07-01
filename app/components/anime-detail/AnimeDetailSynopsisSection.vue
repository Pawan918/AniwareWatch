<script setup lang="ts">
import type { AnimeDetail } from '#shared/anime'

defineProps<{ detail: AnimeDetail }>()
</script>

<template>
  <DetailSection>
    <div class="flex flex-wrap gap-[26px]">
      <div class="min-w-[280px] flex-[1.7]">
        <div class="flex items-center gap-2 text-[15px] font-bold"><Icon name="lucide:book-open" class="text-am-cyan" />Synopsis</div>
        <p class="mt-[9px] text-[13.5px] leading-[1.65] text-[oklch(0.82_0.02_290)]">{{ detail.synopsis }}</p>
      </div>
      <div v-if="detail.tags.length" class="min-w-[200px] flex-1">
        <div class="flex items-center gap-2 text-[15px] font-bold"><Icon name="lucide:tag" class="text-am-cyan" />Tags</div>
        <div class="mt-[9px] flex flex-wrap gap-[7px]">
          <span v-for="t in detail.tags" :key="t" class="rounded-full bg-[oklch(0.22_0.03_290)] px-[11px] py-[5px] text-[11.5px] text-[oklch(0.78_0.03_290)]">{{ t }}</span>
        </div>
      </div>
    </div>
  </DetailSection>
</template>
