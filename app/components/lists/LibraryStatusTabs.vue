<script setup lang="ts">
import type { LibraryStatus } from '~/utils/library'
import { LIBRARY_STATUSES } from '~/utils/library'

// Status tab strip + the (static) sort chip. Data is always sorted by
// last-updated desc, so the chip is a label, not a control.
defineProps<{
  modelValue: LibraryStatus
  counts: Record<LibraryStatus, number>
}>()
const emit = defineEmits<{ 'update:modelValue': [status: LibraryStatus] }>()
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 px-[26px] py-4">
    <BaseToggleButton
      v-for="tab in LIBRARY_STATUSES"
      :key="tab.key"
      :active="modelValue === tab.key"
      class="px-[13px] py-[7px] font-smono text-[11px]"
      @click="emit('update:modelValue', tab.key)"
    >
      {{ tab.label }} <span :class="modelValue === tab.key ? 'opacity-60' : 'text-am-text3'">· {{ counts[tab.key] }}</span>
    </BaseToggleButton>

    <span class="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[oklch(0.22_0.03_285)] px-3 py-[7px] font-smono text-[11.5px] text-am-text2">
      Sort: Last updated <span class="text-am-cyan">↓</span>
    </span>
  </div>
</template>
