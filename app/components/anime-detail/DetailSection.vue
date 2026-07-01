<script setup lang="ts">
// A padded detail-page section. `divider` (default true) draws the bottom
// rule between sections; the last section passes :divider="false".
withDefaults(defineProps<{ divider?: boolean }>(), { divider: true })
</script>

<template>
  <div class="p-[22px]" :class="{ 'border-b border-[oklch(0.42_0.05_285/0.2)]': divider }">
    <slot />
  </div>
</template>
