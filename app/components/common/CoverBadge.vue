<script setup lang="ts">
import { computed } from 'vue'

// Solid badge over cover art (score / EP / premiere date). Position (absolute
// right-2 top-2, flex-none, …) comes from the caller's class attribute. Omit
// `tone` to supply the background via :style instead (Related's dynamic metarank
// color). Glow defaults on for the md size only — the small variants never glow.
const props = withDefaults(defineProps<{
  tone?: 'green' | 'amber' | 'cyan'
  size?: 'md' | 'sm' | 'xs'
  glow?: boolean
}>(), { size: 'md', glow: undefined })

const TONE = { green: 'bg-am-green', amber: 'bg-am-amber', cyan: 'bg-am-cyan' } as const
const GLOW = { green: 'shadow-glow-green', amber: 'shadow-glow-amber', cyan: 'shadow-glow-cyan' } as const
const SIZE = {
  md: 'rounded-[7px] px-[7px] py-[3px] text-[12px]',
  sm: 'rounded-[6px] px-1.5 py-0.5 text-[10px]',
  xs: 'rounded-[5px] px-[5px] py-0.5 text-[10px]'
} as const

const glowOn = computed(() => props.glow ?? props.size === 'md')
</script>

<template>
  <span
    class="font-smono font-bold text-am-ink"
    :class="[SIZE[props.size], tone ? TONE[tone] : '', tone && glowOn ? GLOW[tone] : '']"
  ><slot /></span>
</template>
