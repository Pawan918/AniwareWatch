<script setup lang="ts">
// Tinted attribute tag (Filler / Recap / Top rated / duration / air date). The
// tone→meaning mapping is app-wide: green = good/top, amber = filler/warning,
// neutral = recap/secondary, cyan = informational.
const props = withDefaults(defineProps<{
  tone: 'green' | 'amber' | 'neutral' | 'cyan'
  size?: 'xs' | 'md'
  icon?: string
}>(), { size: 'xs' })

const TONE = {
  green: 'bg-[oklch(0.88_0.19_135/0.14)] text-am-green',
  amber: 'bg-[oklch(0.82_0.12_70/0.14)] text-am-amber',
  neutral: 'bg-[oklch(0.6_0.03_285/0.18)] text-am-text2',
  cyan: 'bg-[oklch(0.86_0.16_200/0.12)] text-am-cyan'
} as const
const SIZE = {
  xs: 'gap-1 rounded-[4px] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide',
  md: 'gap-1.5 rounded-lg px-3 py-2 text-[10px]'
} as const
</script>

<template>
  <span class="inline-flex items-center font-smono" :class="[TONE[props.tone], SIZE[props.size]]">
    <Icon v-if="icon" :name="icon" class="text-[10px]" /><slot />
  </span>
</template>
