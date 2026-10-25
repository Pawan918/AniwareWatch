<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { SCORE_COLORS } from '#shared/anime'
import type { CompareSortKey } from '~/utils/compareView'
import { useAnimeCompareStore } from '~/stores/anime/compare'

// Ratings Comparison — divergence view. Critics % and Audience ×10 share one
// 75–100 axis per row; the colored gap between the dots IS the verdict (no
// separate verdict column). Tabs re-sort client-side — same data, no refetch.
const animeCompare = useAnimeCompareStore()

try {
  await animeCompare.fetchCompare()
} catch {
  // The store keeps error state available for the AsyncSection retry UI.
}

const { rows, loading, error } = storeToRefs(animeCompare)

const TABS: { key: CompareSortKey; label: string }[] = [
  { key: 'top', label: 'Top MetaRank' },
  { key: 'gaps', label: 'Biggest gaps' },
  { key: 'fans', label: 'Fan favorites' }
]
const activeTab = ref<CompareSortKey>('top')
const sortedRows = computed(() => sortCompareRows(rows.value, activeTab.value))

// Insight tiles: the extremes of the current row set. Most-aligned ties break
// toward the higher MetaRank.
const insights = computed(() => {
  const set = rows.value
  if (!set.length) return []
  const byAligned = set.reduce((a, b) =>
    Math.abs(b.delta) < Math.abs(a.delta)
    || (Math.abs(b.delta) === Math.abs(a.delta) && b.metarank > a.metarank) ? b : a)
  const byCritics = set.reduce((a, b) => (b.delta < a.delta ? b : a))
  const byFans = set.reduce((a, b) => (b.delta > a.delta ? b : a))
  return [
    { label: 'MOST ALIGNED', row: byAligned },
    { label: 'CRITICS’ DARLING', row: byCritics },
    { label: 'FAN FAVORITE', row: byFans }
  ].map(t => ({ ...t, delta: gapLabelFor(t.row.delta), color: verdictColorFor(t.row.delta) }))
})

// Axis ticks: 75…100 across the plot column, aligned with scaleScore().
const TICKS = [75, 80, 85, 90, 95, 100]

const GRID = 'grid grid-cols-[2.1fr_4.8fr_1fr_1fr_0.8fr] gap-[18px] min-w-[760px]'

useHead({ title: 'Ratings Comparison — Animeter' })
</script>

<template>
  <div class="page-shell overflow-hidden">
    <!-- toolbar -->
    <div class="flex flex-wrap items-center gap-4 border-b border-am-line px-[26px] py-5">
      <div class="text-[19px] font-bold">Compare · <span class="text-am-cyan">Critics vs Audience</span></div>
      <div class="ml-1.5 flex gap-2">
        <BaseToggleButton
          v-for="tab in TABS"
          :key="tab.key"
          :active="tab.key === activeTab"
          class="px-3 py-1.5 font-smono text-[11px]"
          @click="activeTab = tab.key"
        >{{ tab.label }}</BaseToggleButton>
      </div>
      <div class="ml-auto flex items-center gap-4 font-smono text-[11px] text-am-text2">
        <span class="flex items-center gap-1.5">
          <span class="h-[11px] w-[11px] rounded-full shadow-[0_0_8px_oklch(0.78_0.18_350/0.5)]" :style="{ background: SCORE_COLORS.critics }" />Critics %
        </span>
        <span class="flex items-center gap-1.5">
          <span class="h-[11px] w-[11px] rounded-full shadow-[0_0_8px_oklch(0.86_0.16_200/0.5)]" :style="{ background: SCORE_COLORS.audience }" />Audience ×10
        </span>
        <span class="text-am-text3">gap color = who it favors</span>
      </div>
    </div>

    <AsyncSection
      :loading="loading"
      :error="error"
      :empty="!rows.length"
      error-text="Couldn't load comparison rankings."
      @retry="() => animeCompare.fetchCompare({ force: true }).catch(() => {})"
    >
      <template #loading>
        <div class="space-y-1.5 px-[14px] py-4">
          <BaseSkeleton v-for="n in 8" :key="n" tone="row" rounded="xl" class="h-[58px]" />
        </div>
      </template>

      <template #empty>
        <BaseEmptyState icon="lucide:cloud-off" tone="muted" size="md" class="py-[40px]">
          No rankings to show right now.
        </BaseEmptyState>
      </template>

      <!-- insight tiles -->
      <div class="grid grid-cols-3 gap-3 px-[26px] pb-1 pt-4 max-[720px]:grid-cols-1">
        <div
          v-for="tile in insights"
          :key="tile.label"
          class="rounded-xl border border-[oklch(0.42_0.05_290/0.25)] bg-[oklch(0.21_0.03_290)] px-3.5 py-[11px]"
        >
          <div class="font-smono text-[9px] tracking-[1.5px] text-am-text3">{{ tile.label }}</div>
          <div class="mt-1.5 flex items-baseline justify-between gap-2">
            <span class="truncate text-[14px] font-bold">{{ tile.row.title }}</span>
            <span class="flex-none font-smono text-[11px] font-bold" :style="{ color: tile.color }">{{ tile.delta }}</span>
          </div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <!-- header + axis -->
        <div :class="GRID" class="border-b border-am-line px-[26px] pb-2.5 pt-4 font-smono text-[10.5px] tracking-[1px] text-am-text3">
          <div>TITLE</div>
          <div class="relative h-[14px]">
            <span
              v-for="(tick, i) in TICKS"
              :key="tick"
              class="absolute top-0"
              :style="{ left: `${i * 20}%`, transform: i === 0 ? undefined : i === TICKS.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }"
            >{{ tick }}</span>
          </div>
          <div>GAP</div>
          <div>FAVORITES</div>
          <div>METARANK</div>
        </div>

        <!-- divergence rows -->
        <div class="px-[14px] pb-5 pt-2">
          <CompareDivergenceRow
            v-for="(r, i) in sortedRows"
            :key="r.id"
            :row="r"
            :rank="i + 1"
            :class="GRID"
          />
        </div>
      </div>
    </AsyncSection>
  </div>
</template>
