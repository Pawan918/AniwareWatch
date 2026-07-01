<script setup lang="ts">
import type { AnimeCard } from '#shared/anime'
import { fetchAnimeSearch } from '~/services/anime/animeApi'

const DEBOUNCE_MS = 250
const MIN_CHARS = 2

const route = useRoute()

const query = ref('')
const results = ref<AnimeCard[]>([])
const loading = ref(false)
const open = ref(false)
const root = ref<HTMLElement | null>(null)

// setTimeout handle for debounce + a sequence token so a slow earlier request can't
// overwrite the results of a newer one (no VueUse in the project).
let debounceTimer: ReturnType<typeof setTimeout> | null = null
let requestSeq = 0

// Show the panel whenever it's open and the query is long enough; the inner state
// (loading / results / empty) is chosen by the template.
const showPanel = computed(() =>
  open.value && query.value.trim().length >= MIN_CHARS
)

async function runSearch(term: string) {
  const seq = ++requestSeq
  loading.value = true
  try {
    const res = await fetchAnimeSearch(term)
    if (seq !== requestSeq) return // a newer request superseded this one
    results.value = res.results
  } catch {
    if (seq !== requestSeq) return
    results.value = []
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

watch(query, (value) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  const term = value.trim()
  if (term.length < MIN_CHARS) {
    results.value = []
    loading.value = false
    requestSeq++ // cancel any in-flight request
    return
  }
  // Show the spinner immediately so the panel never flashes "no results" during the
  // debounce/fetch window.
  loading.value = true
  open.value = true
  debounceTimer = setTimeout(() => runSearch(term), DEBOUNCE_MS)
})

function go(card: AnimeCard) {
  open.value = false
  query.value = ''
  results.value = []
  navigateTo(`/anime/${card.id}`)
}

function onEnter() {
  if (results.value.length) go(results.value[0])
}

function onFocus() {
  if (query.value.trim().length >= MIN_CHARS) open.value = true
}

function onPointerDown(event: PointerEvent) {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

// Close the panel on navigation (e.g. after selecting a result).
watch(() => route.fullPath, () => { open.value = false })

onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<template>
  <div ref="root" class="relative">
    <div class="flex items-center gap-2.5 rounded-full border border-[oklch(0.42_0.05_285/0.4)] bg-am-search px-[15px] py-[9px] transition-colors focus-within:border-am-cyan">
      <Icon name="lucide:search" class="flex-none text-[15px] text-am-text3" />
      <input
        v-model="query"
        type="search"
        placeholder="Search anime…"
        aria-label="Search anime"
        class="min-w-0 flex-1 bg-transparent text-[13px] text-am-text outline-none placeholder:text-am-muted"
        @focus="onFocus"
        @keydown.enter.prevent="onEnter"
        @keydown.esc="open = false"
      />
      <Icon v-if="loading" name="lucide:loader-circle" class="flex-none animate-spin text-[14px] text-am-cyan" />
      <button
        v-else-if="query"
        type="button"
        aria-label="Clear search"
        class="flex-none text-am-text3 transition-colors hover:text-am-text"
        @click="query = ''"
      >
        <Icon name="lucide:x" class="text-[14px]" />
      </button>
    </div>

    <div
      v-if="showPanel"
      class="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-card border border-[oklch(0.42_0.05_285/0.3)] bg-am-surface shadow-pop"
    >
      <div v-if="loading && !results.length" class="flex items-center gap-2 px-4 py-4 font-smono text-[11px] text-am-text3">
        <Icon name="lucide:loader-circle" class="animate-spin text-[14px] text-am-cyan" />Searching…
      </div>

      <ul v-else-if="results.length" class="max-h-[420px] overflow-y-auto py-1.5">
        <li v-for="card in results" :key="card.id">
          <button
            type="button"
            class="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-[oklch(0.24_0.03_290)]"
            @click="go(card)"
          >
            <div class="h-[52px] w-[38px] flex-none overflow-hidden rounded-md bg-am-tile">
              <NuxtImg
                v-if="card.cover"
                :src="card.cover"
                :alt="card.title"
                width="38"
                height="52"
                fit="cover"
                class="h-full w-full object-cover"
              />
            </div>
            <div class="min-w-0 flex-1">
              <div class="truncate text-[13px] font-semibold text-am-text">{{ card.title }}</div>
              <div class="mt-0.5 truncate font-smono text-[10px] text-am-text3">{{ card.meta }}</div>
            </div>
            <span
              v-if="card.metarank"
              class="flex-none rounded-full bg-[oklch(0.88_0.19_135/0.14)] px-2 py-0.5 font-smono text-[10px] font-bold text-am-green"
            >{{ card.metarank }}</span>
          </button>
        </li>
      </ul>

      <div v-else class="px-4 py-4 font-smono text-[11px] text-am-text3">
        No titles found for “{{ query.trim() }}”.
      </div>
    </div>
  </div>
</template>
