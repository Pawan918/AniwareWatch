<script setup lang="ts">
import { computed } from 'vue'
import type { AiringScheduleEntry } from '#shared/anime'
import { useAnimeScheduleStore } from '~/stores/anime/schedule'

// Vertical list of today's episodes (home aside): aired ones dimmed to "aired Xh
// ago", the next one to air highlighted with the glowing active-row treatment.
const props = withDefaults(defineProps<{ limit?: number }>(), { limit: 8 })

const store = useAnimeScheduleStore()
const now = useNow(30_000)

const items = computed(() => store.today.slice(0, props.limit))
const highlightId = computed(() => store.today.find(e => e.airingAt * 1000 > now.value)?.id ?? null)

function badge(e: AiringScheduleEntry) {
  return airingBadge(e.airingAt, now.value)
}
</script>

<template>
  <ClientOnly>
    <AsyncSection
      :loading="store.loading"
      :error="store.error"
      :empty="!items.length"
      error-text="Couldn't load today's schedule."
      @retry="() => store.fetchWeek({ force: true }).catch(() => {})"
    >
      <template #loading>
        <div class="flex flex-col gap-2.5">
          <BaseSkeleton v-for="n in 5" :key="n" tone="row" rounded="xl" class="h-[108px]" />
        </div>
      </template>

      <template #empty>
        <BaseEmptyState icon="lucide:calendar-x" size="sm" class="py-[24px]">
          No episodes airing today.
        </BaseEmptyState>
      </template>

      <div class="flex flex-col gap-2.5">
        <ScheduleEpisodeRow
          v-for="entry in items"
          :key="entry.id"
          :entry="entry"
          :time-label="airTimeLabel(entry.airingAt)"
          :badge-label="badge(entry).label"
          :badge-tone="badge(entry).tone"
          :highlight="entry.id === highlightId"
        />
      </div>
    </AsyncSection>

    <template #fallback>
      <div class="flex flex-col gap-2.5">
        <BaseSkeleton v-for="n in 5" :key="n" tone="row" rounded="xl" class="h-[108px]" />
      </div>
    </template>
  </ClientOnly>
</template>
