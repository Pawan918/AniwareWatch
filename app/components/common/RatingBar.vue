<script setup lang="ts">
withDefaults(defineProps<{
  width: string
  color: string
  height?: number
}>(), { height: 5 })
</script>

<template>
  <div class="overflow-hidden rounded-[3px] bg-[oklch(0.3_0.03_290)]" :style="{ height: height + 'px' }">
    <div class="h-full rounded-[3px]" :style="{ width, background: color }" />
  </div>
</template>
