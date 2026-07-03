<script setup lang="ts">
import { computed } from 'vue'
import type { AnimeDetail } from '#shared/anime'

const props = defineProps<{
  detail: AnimeDetail
  tagStyle: (index: number) => Record<string, string>
}>()

const heroImage = computed(() => heroImageSource(props.detail.banner, props.detail.cover))
</script>

<template>
  <div class="relative h-[316px] bg-stripe-hero" :style="{ background: detail.color || undefined }">
    <NuxtImg
      v-if="heroImage"
      :src="heroImage.src"
      :width="heroImage.width"
      :height="heroImage.height"
      :alt="detail.title"
      densities="1x"
      quality="90"
      fit="cover"
      class="absolute inset-0 h-full w-full object-cover [object-position:center_30%]"
    />
    <span v-else class="absolute left-4 top-[14px] inline-flex items-center gap-1.5 font-smono text-[10px] tracking-[2px] text-[oklch(0.72_0.04_292/0.55)]"><Icon name="lucide:image-off" />KEY VISUAL · 16:9</span>
    <div
      class="absolute inset-0 bg-fade-hero"
      :style="detail.color
        ? { background: `linear-gradient(185deg, transparent 16%, color-mix(in oklab, ${detail.color} 50%, oklch(0.14 0.03 288)) 52%, oklch(0.15 0.03 288/.95) 90%)` }
        : undefined"
    />
    <div class="absolute bottom-[22px] left-[26px] right-[26px]">
      <div class="mb-3 flex flex-wrap gap-[7px]">
        <span
          v-for="(tag, i) in detail.genreTags"
          :key="tag"
          class="rounded-full px-[11px] py-[5px] text-[11px] font-bold tracking-[0.5px]"
          :style="tagStyle(i)"
        >{{ tag }}</span>
      </div>
      <h2 class="m-0 text-[42px] font-bold leading-[0.98] tracking-[-1.2px] [text-shadow:0_2px_30px_oklch(0.15_0.03_288/0.8)] max-[640px]:text-[32px]">{{ detail.title }}</h2>
      <div v-if="detail.native" class="mt-2 font-jp text-[14px] text-[oklch(0.85_0.03_290)]">{{ detail.native }}</div>
      <div class="mt-2 font-smono text-[11.5px] text-[oklch(0.78_0.04_290)]">{{ detail.meta }}</div>
    </div>
  </div>
</template>
