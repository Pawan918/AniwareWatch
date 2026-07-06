<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AiringScheduleEntry } from '#shared/anime'
import { useAnimeScheduleStore } from '~/stores/anime/schedule'

// Week view: day-picker tabs + the selected day's episodes as rich rows. Owns the
// <ClientOnly> boundary — the store's `days` getter buckets by the browser's local
// timezone, so it must never run during SSR.
const store = useAnimeScheduleStore()
const now = useNow(30_000)

const selected = ref('')
const activeDay = computed(() => store.days.find(d => d.key === selected.value) ?? store.days[0])

// The next episode to air today gets the glowing active-row treatment.
const highlightId = computed(() => {
  if (!activeDay.value?.isToday) return null
  return activeDay.value.entries.find(e => e.airingAt * 1000 > now.value)?.id ?? null
})

function badge(e: AiringScheduleEntry) {
  return airingBadge(e.airingAt, now.value)
}
</script>

<template>
  <ClientOnly>
    <AsyncSection
      :loading="store.loading"
      :error="store.error"
      :empty="!store.entries.length"
      error-text="Couldn't load this week's schedule."
      @retry="() => store.fetchWeek({ force: true }).catch(() => {})"
    >
      <template #loading>
        <div class="flex gap-2 pb-1">
          <BaseSkeleton v-for="n in 7" :key="n" tone="row2" rounded="none" class="h-8 w-[76px] flex-none rounded-full" />
        </div>
        <div class="mt-4 flex flex-col gap-2.5">
          <BaseSkeleton v-for="n in 4" :key="n" tone="row" rounded="xl" class="h-[108px]" />
        </div>
      </template>

      <template #empty>
        <BaseEmptyState icon="lucide:calendar-x" size="md" class="py-[40px]">
          This week's schedule is unavailable right now.
        </BaseEmptyState>
      </template>

      <ScheduleDayTabs :days="store.days" :selected="activeDay?.key ?? ''" @select="selected = $event" />

      <div v-if="activeDay?.entries.length" class="mt-4 flex flex-col gap-2.5">
        <ScheduleEpisodeRow
          v-for="entry in activeDay.entries"
          :key="entry.id"
          :entry="entry"
          :time-label="airTimeLabel(entry.airingAt)"
          :badge-label="badge(entry).label"
          :badge-tone="badge(entry).tone"
          :highlight="entry.id === highlightId"
        />
      </div>
      <BaseEmptyState v-else icon="lucide:calendar-x" size="sm" class="py-[32px]">
        No episodes on this day.
      </BaseEmptyState>
    </AsyncSection>

    <template #fallback>
      <div class="flex gap-2 pb-1">
        <BaseSkeleton v-for="n in 7" :key="n" tone="row2" rounded="none" class="h-8 w-[76px] flex-none rounded-full" />
      </div>
      <div class="mt-4 flex flex-col gap-2.5">
        <BaseSkeleton v-for="n in 4" :key="n" tone="row" rounded="xl" class="h-[108px]" />
      </div>
    </template>
  </ClientOnly>
</template>
