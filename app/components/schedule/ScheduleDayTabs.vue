<script setup lang="ts">
import type { ScheduleDay } from '~/stores/anime/schedule'

// Day-picker chip row for the week view. Same pill vocabulary as the genre chips;
// active day gets BaseToggleButton's cyan-glow-on-ink state.
defineProps<{ days: ScheduleDay[]; selected: string }>()

const emit = defineEmits<{ (e: 'select', key: string): void }>()
</script>

<template>
  <div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
    <BaseToggleButton
      v-for="day in days"
      :key="day.key"
      :active="day.key === selected"
      shape="pill"
      variant="tile"
      class="px-3.5 py-1.5 font-smono text-[12px]"
      @click="emit('select', day.key)"
    >
      {{ day.isToday ? 'Today' : day.weekday }} {{ day.dayOfMonth }}
      <span v-if="day.entries.length" class="text-[10px] opacity-75">{{ day.entries.length }}</span>
    </BaseToggleButton>
  </div>
</template>

<style scoped>
.no-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
