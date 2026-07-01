<script setup lang="ts">
const props = defineProps<{
  score: number
  color?: string
}>()

const ringColor = computed(() => props.color ?? 'oklch(0.88 0.19 135)')
const ring = computed(
  () => `conic-gradient(${ringColor.value} 0 ${props.score}%, oklch(0.3 0.04 290) ${props.score}% 100%)`
)
</script>

<template>
  <div class="relative h-24 w-24 flex-none rounded-full shadow-glow-ring" :style="{ background: ring }">
    <div class="absolute inset-2 flex flex-col items-center justify-center rounded-full bg-am-bg">
      <span class="text-[32px] font-bold leading-none" :style="{ color: ringColor }">{{ score }}</span>
      <span class="mt-0.5 font-smono text-[8px] tracking-[1.5px] text-[oklch(0.66_0.03_290)]">META</span>
    </div>
  </div>
</template>
