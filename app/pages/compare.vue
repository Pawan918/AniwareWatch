<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { VERDICT_COLORS, VERDICT_LABELS, SCORE_COLORS, type Verdict } from '#shared/anime'
import { useAnimeCompareStore } from '~/stores/anime/compare'

const animeCompare = useAnimeCompareStore()

try {
  await animeCompare.fetchCompare()
} catch {
  // The store keeps error state available for future UI without breaking the page.
}

const { rows, loading, error } = storeToRefs(animeCompare)

const tabs = [
  { label: 'Top 8', icon: 'lucide:trophy' },
  { label: 'Trending', icon: 'lucide:trending-up' },
  { label: 'All time', icon: 'lucide:history' }
]
const activeTab = ref('Top 8')

const VERDICT_ICONS: Record<Verdict, string> = {
  Aligned: 'lucide:scale',
  Critics: 'lucide:pen-tool',
  Fans: 'lucide:heart'
}
const legend = (['Aligned', 'Critics', 'Fans'] as Verdict[]).map(v => ({
  label: VERDICT_LABELS[v],
  color: VERDICT_COLORS[v],
  icon: VERDICT_ICONS[v]
}))
// Rows carry only vlabel/vcol; map a label back to its verdict icon for the cell.
const verdictIconByLabel: Record<string, string> = Object.fromEntries(
  (['Aligned', 'Critics', 'Fans'] as Verdict[]).map(v => [VERDICT_LABELS[v], VERDICT_ICONS[v]])
)

const GRID = 'grid grid-cols-[2.7fr_1.5fr_1.5fr_1.5fr_1fr_1.4fr] gap-[18px] min-w-[680px]'

useHead({ title: 'Ratings Comparison — Animeter' })
</script>

<template>
  <div class="overflow-hidden rounded-card bg-am-bg font-grotesk text-am-text shadow-card">
    <!-- toolbar -->
    <div class="flex flex-wrap items-center gap-4 border-b border-am-line px-[26px] py-5">
      <div class="text-[19px] font-bold">Compare · <span class="text-am-cyan">Top anime</span></div>
      <div class="ml-1.5 flex gap-2">
        <BaseToggleButton
          v-for="tab in tabs"
          :key="tab.label"
          :active="tab.label === activeTab"
          :glow="false"
          class="px-3 py-1.5 font-smono text-[11px]"
          @click="activeTab = tab.label"
        ><Icon :name="tab.icon" />{{ tab.label }}</BaseToggleButton>
      </div>
      <div class="ml-auto flex items-center gap-4 font-smono text-[11px] text-am-text2">
        <span v-for="l in legend" :key="l.label" class="flex items-center gap-1.5">
          <span class="h-[9px] w-[9px] rounded-sm" :style="{ background: l.color }" />
          <Icon :name="l.icon" :style="{ color: l.color }" />{{ l.label }}
        </span>
      </div>
    </div>

    <div class="overflow-x-auto">
      <!-- header row -->
      <div :class="GRID" class="border-b border-am-line px-[26px] py-[14px] font-smono text-[10.5px] tracking-[1px] text-am-text3">
        <div class="flex items-center gap-1.5"><Icon name="lucide:clapperboard" />TITLE</div>
        <div class="flex items-center gap-1.5"><Icon name="lucide:pen-tool" />CRITICS&nbsp;%</div>
        <div class="flex items-center gap-1.5"><Icon name="lucide:users" />AUDIENCE&nbsp;/10</div>
        <div class="flex items-center gap-1.5"><Icon name="lucide:heart" />FAVORITES</div>
        <div class="flex items-center gap-1.5"><Icon name="lucide:gauge" />METARANK</div>
        <div class="flex items-center gap-1.5"><Icon name="lucide:scale" />VERDICT</div>
      </div>

      <!-- rows -->
      <div class="px-[14px] pb-4 pt-2">
        <AsyncSection
          :loading="loading"
          :error="error"
          :empty="!rows.length"
          error-text="Couldn't load comparison rankings."
          @retry="() => animeCompare.fetchCompare({ force: true }).catch(() => {})"
        >
          <template #loading>
            <div class="px-3 py-[30px] font-smono text-[12px] text-am-text3">loading rankings…</div>
          </template>

          <template #empty>
            <BaseEmptyState icon="lucide:cloud-off" tone="muted" size="md" class="py-[40px]">
              No rankings to show right now.
            </BaseEmptyState>
          </template>

          <NuxtLink
            v-for="r in rows"
            :key="r.id"
            :to="`/anime/${r.id}`"
            :class="GRID"
            class="items-center rounded-xl px-3 py-[13px] text-inherit transition-colors hover:bg-[oklch(0.21_0.03_285)]"
          >
          <div class="flex min-w-0 items-center gap-3">
            <span class="w-[18px] flex-none font-smono text-[12px] text-am-muted">{{ r.rank }}</span>
            <span class="h-[9px] w-[9px] flex-none rounded-full" :style="{ background: r.accent }" />
            <div class="min-w-0">
              <div class="truncate text-[13.5px] font-bold leading-[1.2]">{{ r.title }}</div>
              <div class="mt-px text-[10.5px] text-am-text3">{{ r.genre }}</div>
            </div>
          </div>

          <div>
            <div class="mb-[5px] font-smono text-[15px] font-bold text-am-magenta2">{{ r.criticsStr }}</div>
            <RatingBar :width="r.criticsStr" :color="SCORE_COLORS.critics" :height="4" />
          </div>

          <div>
            <div class="mb-[5px] font-smono text-[15px] font-bold text-am-cyan">{{ r.audienceStr }}</div>
            <RatingBar :width="r.auW" :color="SCORE_COLORS.audience" :height="4" />
          </div>

          <div>
            <div class="mb-[5px] font-smono text-[15px] font-bold text-am-green">{{ r.favouritesStr }}</div>
            <RatingBar :width="r.favW" :color="SCORE_COLORS.fans" :height="4" />
          </div>

          <div class="text-[22px] font-bold text-am-text">{{ r.metarank }}</div>

          <div class="flex items-center gap-1.5 font-smono text-[11px] font-bold" :style="{ color: r.vcol }">
            <span class="h-[9px] w-[9px] flex-none rounded-sm" :style="{ background: r.vcol }" />
            <Icon :name="verdictIconByLabel[r.vlabel]" class="flex-none" />{{ r.vlabel }}
          </div>
        </NuxtLink>
        </AsyncSection>
      </div>
    </div>
  </div>
</template>
