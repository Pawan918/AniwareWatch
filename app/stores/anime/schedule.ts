import { computed } from 'vue'
import { defineStore } from 'pinia'
import type { AiringScheduleEntry, WeeklyScheduleResponse } from '#shared/anime'
import { fetchWeeklySchedule } from '~/services/anime/api'
import { useResourceState } from './resourceState'

// One local calendar day of the week view. `key` is the local date, not a weekday
// index: the 7-day response window has the same weekday at both ends, so bucketing
// by weekday alone would mix today with next week's same-weekday early airings.
export interface ScheduleDay {
  key: string // local 'YYYY-MM-DD'
  weekday: string // 'Sun'..'Sat'
  dayOfMonth: number
  isToday: boolean
  entries: AiringScheduleEntry[] // airingAt asc
}

function localDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const useAnimeScheduleStore = defineStore('animeSchedule', () => {
  const state = useResourceState<WeeklyScheduleResponse>("Could not load this week's schedule.")

  const entries = computed(() => state.response.value?.entries ?? [])

  // Buckets entries into the next 7 LOCAL calendar days (today first). Entries
  // past day 6 — the partial 8th date at the end of the server window — are
  // dropped. Timezone-dependent: only read from <ClientOnly>-guarded components.
  const days = computed<ScheduleDay[]>(() => {
    const base = new Date()
    const buckets = new Map<string, ScheduleDay>()
    for (let i = 0; i < 7; i++) {
      // Date-constructor arithmetic (day + i) is DST-safe, unlike adding 24h ticks.
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)
      const key = localDateKey(d)
      buckets.set(key, {
        key,
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayOfMonth: d.getDate(),
        isToday: i === 0,
        entries: []
      })
    }
    for (const e of entries.value) {
      buckets.get(localDateKey(new Date(e.airingAt * 1000)))?.entries.push(e)
    }
    return [...buckets.values()]
  })

  const today = computed(() => days.value[0]?.entries ?? [])

  const fetchWeek = (options: { force?: boolean } = {}) => state.load(fetchWeeklySchedule, options)

  return { ...state, entries, days, today, fetchWeek }
})
