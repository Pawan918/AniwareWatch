<script setup lang="ts">
import { computed } from 'vue'
import type { ScoreBucket } from '#shared/anime'

const props = defineProps<{ buckets: ScoreBucket[]; mean?: number }>()

// Cyan guide line for the mean (matches the AUDIENCE accent / am-cyan token).
const MEAN_COLOR = 'oklch(0.86 0.16 200 / 0.7)'

// Mean marker x, mapped onto the bucket-centre axis (buckets span ~10→100). Returns a
// percentage, or null when there's no mean / no buckets. Clamped to the chart width.
const markerLeft = computed(() => {
  const b = props.buckets
  const n = b.length
  const mean = props.mean ?? 0
  if (!n || mean <= 0) return null
  const first = b[0]!.score
  const last = b[n - 1]!.score
  const span = last - first || 1
  const idx = ((mean - first) / span) * (n - 1)
  const frac = Math.min(1, Math.max(0, (idx + 0.5) / n))
  return frac * 100
})
</script>

<template>
  <div>
    <div class="relative flex items-end gap-1.5">
      <!-- mean guide line spanning the chart -->
      <div
        v-if="markerLeft != null"
        class="pointer-events-none absolute inset-y-0 z-10 w-px -translate-x-1/2"
        :style="{ left: markerLeft + '%', background: MEAN_COLOR }"
      />
      <div v-for="b in buckets" :key="b.score" class="flex flex-1 flex-col items-center">
        <span class="mb-1 font-smono text-[9px] leading-none text-am-text3">{{ b.pct }}%</span>
        <div class="flex h-[120px] w-full items-end">
          <div
            class="min-h-[4px] w-full rounded-t-[3px] transition-opacity hover:opacity-80"
            :style="{ height: b.h + '%', background: b.color }"
            :title="`${b.score}: ${b.amount.toLocaleString('en-US')} ratings`"
          />
        </div>
        <span class="mt-1.5 font-smono text-[9px] leading-none text-am-text3">{{ b.score }}</span>
      </div>
    </div>

    <div v-if="markerLeft != null" class="mt-2 flex items-center gap-1.5 font-smono text-[10px] text-am-text2">
      <span class="inline-block h-2.5 w-px" :style="{ background: MEAN_COLOR }" />
      mean {{ Math.round(mean ?? 0) }}
    </div>
  </div>
</template>
