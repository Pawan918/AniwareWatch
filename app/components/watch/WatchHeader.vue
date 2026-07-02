<script setup lang="ts">
defineProps<{
  title: string
  backTo: string
  // Selected episode number (null while the source is still resolving).
  episodeNumber: number | null
  provider: string | null
  server: string | null
}>()
</script>

<template>
  <!-- Header: stripe background with fade overlay -->
  <div class="relative overflow-hidden bg-stripe-hero px-[22px] py-5 max-[640px]:px-4">
    <div class="pointer-events-none absolute inset-0 bg-fade-hero" />
    <div class="relative">
      <NuxtLink
        :to="backTo"
        class="mb-3 inline-flex items-center gap-1.5 font-smono text-[10px] tracking-[1px] text-am-text2 transition-colors hover:text-am-cyan [text-shadow:0_1px_8px_oklch(0.08_0.02_285/0.8)]"
      >
        <Icon name="lucide:arrow-left" class="text-[11px]" />BACK TO DETAILS
      </NuxtLink>
      <div class="flex flex-wrap items-center gap-3">
        <h1 class="min-w-0 flex-1 truncate text-[26px] font-bold leading-tight tracking-[-0.5px] [text-shadow:0_2px_20px_oklch(0.15_0.03_288/0.7)] max-[640px]:text-[20px]">
          {{ title }}
        </h1>
        <div class="flex flex-wrap items-center gap-2 font-smono text-[10px] max-[640px]:w-full">
          <span
            v-if="episodeNumber != null"
            class="inline-flex items-center gap-1.5 rounded-full border border-am-cyan bg-[oklch(0.86_0.16_200/0.18)] px-[11px] py-[5px] text-am-cyan"
          >
            <Icon name="lucide:play-circle" class="text-[11px]" />Episode {{ episodeNumber }}
          </span>
          <span
            v-if="provider"
            class="inline-flex items-center gap-1 rounded-full border border-am-line2 bg-[oklch(0.21_0.03_290/0.7)] px-[11px] py-[5px] text-am-text2"
          >
            <Icon name="lucide:radio" class="text-[10px]" />{{ provider }}
          </span>
          <span
            v-if="server"
            class="inline-flex items-center gap-1 rounded-full border border-am-line2 bg-[oklch(0.21_0.03_290/0.7)] px-[11px] py-[5px] uppercase text-am-text2"
          >
            <Icon name="lucide:languages" class="text-[10px]" />{{ server }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
