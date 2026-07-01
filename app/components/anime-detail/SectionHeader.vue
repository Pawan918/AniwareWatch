<script setup lang="ts">
// Shared section header: lucide icon + title on the left, optional meta on the right.
// Use the default slot for a custom title (e.g. a coloured label); `meta` prop or the
// #meta slot for the right-aligned note.
defineProps<{ icon?: string; title?: string; meta?: string }>()
</script>

<template>
  <div class="mb-[15px] flex items-center justify-between gap-3">
    <div class="flex items-center gap-2 text-[15px] font-bold">
      <Icon v-if="icon" :name="icon" class="text-am-cyan" /><slot>{{ title }}</slot>
    </div>
    <span v-if="meta || $slots.meta" class="flex-none font-smono text-[11px] text-am-text3">
      <slot name="meta">{{ meta }}</slot>
    </span>
  </div>
</template>
