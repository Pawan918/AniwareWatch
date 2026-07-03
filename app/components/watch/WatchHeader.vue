<script setup lang="ts">
defineProps<{
  title: string
  backTo: string
  // Selected episode number (null while the source is still resolving).
  episodeNumber: number | null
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
      <div class="flex items-center gap-3">
        <h1 class="min-w-0 flex-1 truncate text-[26px] font-bold leading-tight tracking-[-0.5px] [text-shadow:0_2px_20px_oklch(0.15_0.03_288/0.7)] max-[640px]:text-[20px]">
          {{ title }}
        </h1>
        <span
          v-if="episodeNumber != null"
          class="flex-none rounded-[7px] bg-am-cyan px-[7px] py-[3px] font-smono text-[12px] font-bold text-am-ink shadow-glow-cyan"
        >EP {{ episodeNumber }}</span>
      </div>
    </div>
  </div>
</template>
