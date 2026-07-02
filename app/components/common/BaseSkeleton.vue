<script setup lang="ts">
// Blinking placeholder block shown while content loads. Dimensions come from the
// caller (h-*, w-*, aspect-*) via the class attribute; tone picks the surface it
// sits on so the blink stays visible.
const props = withDefaults(defineProps<{
  tone?: 'row' | 'row2' | 'tile' | 'player'
  rounded?: 'sm' | 'xl' | 'none'
}>(), { tone: 'row2', rounded: 'sm' })

const TONE = {
  row: 'bg-am-row',
  row2: 'bg-am-row2',
  tile: 'bg-am-tile',
  player: 'bg-[oklch(0.08_0.02_285)]'
} as const
const ROUNDED = { sm: 'rounded', xl: 'rounded-xl', none: '' } as const
</script>

<template>
  <div class="animate-amBlink" :class="[TONE[props.tone], ROUNDED[props.rounded]]" aria-hidden="true" />
</template>
