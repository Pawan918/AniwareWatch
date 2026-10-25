<script setup lang="ts">
import { computed } from 'vue'
import type { CompareRow } from '#shared/anime'

// One divergence row: critics (magenta) and audience (cyan) dots on the shared
// 75–100 axis; the colored segment between them is the verdict — its hue says
// who the title favors. Grid columns come from the page via the class attribute.
const props = defineProps<{
  row: CompareRow
  rank: number
}>()

const crL = computed(() => scaleScore(props.row.critics))
const auL = computed(() => scaleScore(props.row.audience * 10))
const segLeft = computed(() => Math.min(crL.value, auL.value))
const segWidth = computed(() => Math.abs(crL.value - auL.value))
const vcol = computed(() => verdictColorFor(props.row.delta))
const gapLabel = computed(() => gapLabelFor(props.row.delta))
</script>

<template>
  <NuxtLink
    :to="`/anime/${row.id}`"
    class="items-center rounded-xl px-3 py-[10px] text-inherit transition-colors hover:bg-[oklch(0.21_0.03_285)]"
  >
    <!-- TITLE -->
    <div class="flex min-w-0 items-center gap-3">
      <span class="w-[18px] flex-none font-smono text-[12px] text-am-muted">{{ rank }}</span>
      <span class="h-[9px] w-[9px] flex-none rounded-full" :style="{ background: row.accent }" />
      <div class="min-w-0">
        <div class="truncate text-[13.5px] font-bold leading-[1.2]" :title="row.title">{{ row.title }}</div>
        <div class="mt-px text-[10.5px] text-am-text3">{{ row.genre }}</div>
      </div>
    </div>

    <!-- Divergence plot -->
    <div class="relative h-[38px]">
      <div class="absolute left-0 right-0 top-[18px] h-[2px] bg-[oklch(0.28_0.03_290)]" />
      <div
        class="absolute top-[17px] h-[4px] rounded-[2px] opacity-90"
        :style="{ left: `${segLeft}%`, width: `${segWidth}%`, background: vcol }"
      />
      <span
        class="absolute top-[12px] h-[14px] w-[14px] -translate-x-1/2 rounded-full border-[2.5px] border-am-bg bg-am-magenta2 shadow-[0_0_10px_oklch(0.78_0.18_350/0.55)]"
        :style="{ left: `${crL}%` }"
      />
      <span
        class="absolute top-[12px] h-[14px] w-[14px] -translate-x-1/2 rounded-full border-[2.5px] border-am-bg bg-am-cyan shadow-[0_0_10px_oklch(0.86_0.16_200/0.55)]"
        :style="{ left: `${auL}%` }"
      />
      <span
        class="absolute -top-[2px] -translate-x-1/2 font-smono text-[9.5px] font-bold text-am-magenta2"
        :style="{ left: `${crL}%` }"
      >{{ row.criticsStr }}</span>
      <span
        class="absolute top-[28px] -translate-x-1/2 font-smono text-[9.5px] font-bold text-am-cyan"
        :style="{ left: `${auL}%` }"
      >{{ row.audienceStr }}</span>
    </div>

    <!-- GAP -->
    <div>
      <span
        class="inline-flex items-center whitespace-nowrap rounded-full border px-[9px] py-1 font-smono text-[10.5px] font-bold"
        :style="{ color: vcol, background: vcol.replace(')', '/.12)'), borderColor: vcol.replace(')', '/.4)') }"
      >{{ gapLabel }}</span>
    </div>

    <!-- FAVORITES -->
    <div class="flex items-center gap-1 font-smono text-[12.5px] font-bold text-am-green">
      <Icon name="lucide:heart" class="text-[11px]" />{{ row.favouritesStr }}
    </div>

    <!-- METARANK -->
    <div>
      <CoverBadge tone="green">{{ row.metarank }}</CoverBadge>
    </div>
  </NuxtLink>
</template>
