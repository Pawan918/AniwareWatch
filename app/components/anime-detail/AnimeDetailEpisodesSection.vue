<script setup lang="ts">
import { computed, toRef } from 'vue'

const props = defineProps<{ id: number; title: string }>()

// Self-fetches from Jikan (AniList has no per-episode ratings). episodeScoreColor +
// useAnimeEpisodes are auto-imported from composables/anime-detail.
const { episodes, hasMore, loadMore, loading, loadingMore } = useAnimeEpisodes(toRef(props, 'id'))

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'anime'
}

const watchSlug = computed(() => `${props.id}-${slugify(props.title)}`)

function episodeRoute(ep: { number: number }) {
  return { path: `/watch/${watchSlug.value}`, query: { episode: ep.number } }
}

const badge = 'rounded-[4px] px-1.5 py-0.5 font-smono text-[9px] font-bold uppercase tracking-wide'
const loadBtn = 'font-smono text-[12px] rounded-lg border bg-am-tile border-[oklch(0.45_0.05_285/0.4)] text-am-text2 hover:text-am-text px-4 py-[7px] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
</script>

<template>
  <DetailSection>
    <SectionHeader icon="lucide:list-video" title="Episodes" meta="ratings · out of 5" />

    <!-- Episode ratings come from MyAnimeList client-side; ClientOnly keeps SSR
         deterministic and renders the skeleton fallback on the server. -->
    <ClientOnly>
      <div v-if="loading && !episodes.length" class="flex flex-col gap-2.5">
        <div v-for="i in 4" :key="i" class="h-[52px] animate-amBlink rounded-xl bg-[oklch(0.2_0.03_290)]" />
      </div>

      <p v-else-if="!episodes.length" class="font-smono text-[12px] text-am-text3">
        Episode ratings are unavailable right now.
      </p>

      <template v-else>
        <div class="flex flex-col gap-2.5">
          <NuxtLink
            v-for="ep in episodes"
            :key="ep.number"
            :to="episodeRoute(ep)"
            class="flex items-center gap-3 rounded-xl bg-[oklch(0.2_0.03_290)] px-3 py-2.5 transition-colors hover:bg-[oklch(0.24_0.03_290)]"
          >
            <div class="w-9 flex-none text-center font-smono text-[12px] text-am-text3">{{ pad(ep.number) }}</div>

            <div class="min-w-0 flex-1">
              <div class="truncate text-[13px] font-bold leading-[1.3]">{{ ep.title }}</div>
              <div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span v-if="ep.airedStr" class="font-smono text-[10px] text-am-text3">{{ ep.airedStr }}</span>
                <span v-if="ep.topRated" :class="badge" class="inline-flex items-center gap-1 bg-[oklch(0.88_0.19_135/0.16)] text-am-green"><Icon name="lucide:award" class="text-[10px]" />Top rated</span>
                <span v-if="ep.filler" :class="badge" class="inline-flex items-center gap-1 bg-[oklch(0.82_0.12_70/0.16)] text-am-amber"><Icon name="lucide:skip-forward" class="text-[10px]" />Filler</span>
                <span v-if="ep.recap" :class="badge" class="inline-flex items-center gap-1 bg-[oklch(0.6_0.03_285/0.18)] text-am-text2"><Icon name="lucide:rotate-ccw" class="text-[10px]" />Recap</span>
              </div>
            </div>

            <div class="flex-none font-smono text-[12.5px] font-bold">
              <span v-if="ep.score != null" class="inline-flex items-center gap-1" :style="{ color: episodeScoreColor(ep.score) }"><Icon name="lucide:star" /> {{ ep.score.toFixed(2) }}</span>
              <span v-else class="text-am-text3">—</span>
            </div>

            <Icon name="lucide:play" class="flex-none text-[13px] text-am-cyan" />
          </NuxtLink>
        </div>

        <div v-if="hasMore" class="mt-3.5 flex justify-center">
          <button type="button" :class="loadBtn" :disabled="loadingMore" @click="loadMore">
            {{ loadingMore ? 'Loading…' : 'Load more episodes' }}
          </button>
        </div>
      </template>

      <template #fallback>
        <div class="flex flex-col gap-2.5">
          <div v-for="i in 4" :key="i" class="h-[52px] animate-amBlink rounded-xl bg-[oklch(0.2_0.03_290)]" />
        </div>
      </template>
    </ClientOnly>
  </DetailSection>
</template>
