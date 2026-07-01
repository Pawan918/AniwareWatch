<script setup lang="ts">
import type {
  AnimeEpisodeDetailResponse,
  AnimeWatchResponse,
  WatchLanguage
} from '#shared/anime'

const EPISODES_PER_RANGE = 100

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const episodeNumber = computed(() =>
  Math.min(5000, Math.max(1, Math.floor(Number(route.query.episode) || 1)))
)
const language = computed<WatchLanguage>(() => route.query.language === 'dub' ? 'dub' : 'sub')

const { data, pending, error } = await useFetch<AnimeWatchResponse>(
  () => `/api/watch/${slug.value}`,
  {
    query: computed(() => ({
      episode: episodeNumber.value,
      language: language.value
    }))
  }
)

const watchData = computed(() => data.value)
const episodes = computed(() => watchData.value?.episodes ?? [])
const selectedEpisode = computed(() => watchData.value?.selectedEpisode ?? null)
const embedUrl = computed(() => watchData.value?.embedUrl ?? '')
const episodeInfoPath = computed(() =>
  `/api/anime/${watchData.value?.animeId || 0}/episodes/${episodeNumber.value}`
)

const {
  data: episodeInfo,
  pending: episodeInfoPending,
  error: episodeInfoError
} = useLazyFetch<AnimeEpisodeDetailResponse>(episodeInfoPath, { server: false })

const iframeLoading = ref(true)
const playerError = ref('')
const selectedRangeStart = ref(0)
const languageOptions: WatchLanguage[] = ['sub', 'dub']

const rangeOptions = computed(() =>
  Array.from(
    { length: Math.ceil(episodes.value.length / EPISODES_PER_RANGE) },
    (_, index) => {
      const start = index * EPISODES_PER_RANGE
      const end = Math.min(start + EPISODES_PER_RANGE, episodes.value.length)
      return {
        start,
        end,
        label: `Episodes ${start + 1}–${end}`
      }
    }
  )
)

const visibleEpisodes = computed(() =>
  episodes.value.slice(
    selectedRangeStart.value,
    selectedRangeStart.value + EPISODES_PER_RANGE
  )
)

const backToDetail = computed(() => {
  const id = watchData.value?.animeId
  return id != null ? `/anime/${id}` : '/'
})

function watchRoute(episode: number, nextLanguage: WatchLanguage = language.value) {
  return {
    path: `/watch/${slug.value}`,
    query: { episode, language: nextLanguage }
  }
}

function parsePlayerMessage(value: unknown): Record<string, unknown> | null {
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      return null
    }
  }
  return value && typeof value === 'object' ? value as Record<string, unknown> : null
}

function onPlayerMessage(event: MessageEvent) {
  if (!embedUrl.value) return

  let expectedOrigin = ''
  try {
    expectedOrigin = new URL(embedUrl.value).origin
  } catch {
    return
  }
  if (event.origin !== expectedOrigin) return

  const message = parsePlayerMessage(event.data)
  if (message?.event === 'error') {
    playerError.value = 'MegaPlay reported a playback error for this episode.'
  }
}

function onIframeError() {
  iframeLoading.value = false
  playerError.value = 'Could not load the MegaPlay player.'
}

watch(embedUrl, () => {
  iframeLoading.value = true
  playerError.value = ''
})

watch([episodeNumber, () => episodes.value.length], ([episode]) => {
  selectedRangeStart.value =
    Math.floor((Number(episode) - 1) / EPISODES_PER_RANGE) * EPISODES_PER_RANGE
}, { immediate: true })

onMounted(() => window.addEventListener('message', onPlayerMessage))
onBeforeUnmount(() => window.removeEventListener('message', onPlayerMessage))

useHead(() => ({
  title: watchData.value
    ? `${watchData.value.title} episode ${selectedEpisode.value?.number ?? episodeNumber.value} - Animeter`
    : 'Watch - Animeter'
}))
</script>

<template>
  <div class="rounded-card bg-am-bg font-grotesk text-am-text shadow-card">

    <!-- Header: stripe background with fade overlay -->
    <div class="relative overflow-hidden bg-stripe-hero px-[22px] py-5 max-[640px]:px-4">
      <div class="pointer-events-none absolute inset-0 bg-fade-hero" />
      <div class="relative">
        <NuxtLink
          :to="backToDetail"
          class="mb-3 inline-flex items-center gap-1.5 font-smono text-[10px] tracking-[1px] text-am-text2 transition-colors hover:text-am-cyan [text-shadow:0_1px_8px_oklch(0.08_0.02_285/0.8)]"
        >
          <Icon name="lucide:arrow-left" class="text-[11px]" />BACK TO DETAILS
        </NuxtLink>
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="min-w-0 flex-1 truncate text-[26px] font-bold leading-tight tracking-[-0.5px] [text-shadow:0_2px_20px_oklch(0.15_0.03_288/0.7)] max-[640px]:text-[20px]">
            {{ watchData?.title || 'Watch' }}
          </h1>
          <div class="flex flex-wrap items-center gap-2 font-smono text-[10px] max-[640px]:w-full">
            <span
              v-if="selectedEpisode"
              class="inline-flex items-center gap-1.5 rounded-full border border-am-cyan bg-[oklch(0.86_0.16_200/0.18)] px-[11px] py-[5px] text-am-cyan"
            >
              <Icon name="lucide:play-circle" class="text-[11px]" />Episode {{ selectedEpisode.number }}
            </span>
            <span
              v-if="watchData?.provider"
              class="inline-flex items-center gap-1 rounded-full border border-[oklch(0.42_0.05_285/0.4)] bg-[oklch(0.21_0.03_290/0.7)] px-[11px] py-[5px] text-am-text2"
            >
              <Icon name="lucide:radio" class="text-[10px]" />{{ watchData.provider }}
            </span>
            <span
              v-if="watchData?.server"
              class="inline-flex items-center gap-1 rounded-full border border-[oklch(0.42_0.05_285/0.4)] bg-[oklch(0.21_0.03_290/0.7)] px-[11px] py-[5px] uppercase text-am-text2"
            >
              <Icon name="lucide:languages" class="text-[10px]" />{{ watchData.server }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Body -->
    <div class="p-[22px] max-[640px]:p-4">

      <!-- Zone A: Video + Episode sidebar -->
      <div class="grid grid-cols-[1fr_340px] items-start gap-5 max-[960px]:grid-cols-1">

        <!-- Left: Video player + language toggle -->
        <section class="flex min-w-0 flex-col gap-3">
          <div
            class="overflow-hidden rounded-card border border-[oklch(0.42_0.05_285/0.28)] bg-black transition-shadow duration-500"
            :class="!iframeLoading && embedUrl ? 'shadow-pop' : 'shadow-card'"
          >
            <ClientOnly>
              <div class="relative aspect-video bg-black">
                <iframe
                  v-if="embedUrl"
                  :key="embedUrl"
                  :src="embedUrl"
                  title="MegaPlay anime player"
                  class="h-full w-full border-0 bg-black"
                  allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                  referrerpolicy="strict-origin-when-cross-origin"
                  allowfullscreen
                  @load="iframeLoading = false"
                  @error="onIframeError"
                />

                <div
                  v-if="pending || (embedUrl && iframeLoading)"
                  class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[oklch(0.08_0.02_285)]"
                >
                  <Icon name="lucide:loader-circle" class="animate-spin text-[40px] text-am-cyan" />
                  <div class="text-center">
                    <div class="text-[15px] font-bold">{{ watchData?.title || 'Loading' }}</div>
                    <div class="mt-1 font-smono text-[11px] text-am-text3">
                      {{ selectedEpisode ? `Episode ${selectedEpisode.number}` : 'Fetching episode source…' }}
                    </div>
                  </div>
                </div>

                <div
                  v-else-if="error || !embedUrl"
                  class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[oklch(0.08_0.02_285)] px-6 text-center"
                >
                  <div class="flex h-14 w-14 items-center justify-center rounded-full bg-[oklch(0.82_0.12_70/0.14)]">
                    <Icon name="lucide:radio-tower" class="text-[28px] text-am-amber" />
                  </div>
                  <div>
                    <div class="text-[15px] font-bold">Episode source unavailable</div>
                    <p class="mt-2 max-w-[420px] font-smono text-[11px] leading-5 text-am-text3">
                      {{ watchData?.message || 'Could not load this episode source.' }}
                    </p>
                  </div>
                </div>
              </div>

              <template #fallback>
                <div class="aspect-video animate-amBlink bg-[oklch(0.08_0.02_285)]" />
              </template>
            </ClientOnly>
          </div>

          <!-- Language toggle + player error -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex gap-2" aria-label="Audio language">
              <NuxtLink
                v-for="option in languageOptions"
                :key="option"
                :to="watchRoute(episodeNumber, option)"
                class="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-smono text-[11px] uppercase transition-all duration-200"
                :class="language === option
                  ? 'bg-am-cyan text-am-ink font-bold shadow-glow-cyan'
                  : 'border border-[oklch(0.42_0.05_285/0.4)] bg-am-tile text-am-text2 hover:text-am-text'"
              >
                <Icon name="lucide:languages" class="text-[12px]" />{{ option }}
              </NuxtLink>
            </div>
            <p v-if="playerError" class="font-smono text-[11px] text-am-amber">{{ playerError }}</p>
          </div>
        </section>

        <!-- Right: Episode browser (sticky on desktop) -->
        <section class="min-w-0 rounded-card border border-[oklch(0.42_0.05_285/0.22)] bg-[oklch(0.17_0.025_290)] p-4 shadow-card">
          <!-- Section header -->
          <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <Icon name="lucide:list-video" class="text-am-cyan" />
              <span class="font-smono text-[11px] font-bold tracking-[1px] text-am-text">EPISODES</span>
              <span
                v-if="episodes.length"
                class="rounded-full bg-[oklch(0.86_0.16_200/0.15)] px-2 py-0.5 font-smono text-[9px] text-am-cyan"
              >{{ episodes.length }}</span>
            </div>
            <label v-if="rangeOptions.length > 1" class="relative">
              <span class="sr-only">Episode range</span>
              <select
                v-model.number="selectedRangeStart"
                class="min-w-[160px] appearance-none rounded-lg border border-[oklch(0.42_0.05_285/0.45)] bg-am-tile py-2 pl-3 pr-9 font-smono text-[11px] text-am-text outline-none transition-colors focus:border-am-cyan"
              >
                <option v-for="range in rangeOptions" :key="range.start" :value="range.start">
                  {{ range.label }}
                </option>
              </select>
              <Icon name="lucide:chevron-down" class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-am-text3" />
            </label>
          </div>

          <div v-if="pending && !episodes.length" class="flex flex-col gap-2">
            <div v-for="i in 8" :key="i" class="h-11 animate-amBlink rounded-xl bg-am-tile" />
          </div>

          <div v-else-if="visibleEpisodes.length" class="max-h-[520px] overflow-y-auto pr-1">
            <div class="flex flex-col gap-1.5">
              <NuxtLink
                v-for="episode in visibleEpisodes"
                :key="episode.id"
                :to="watchRoute(episode.number)"
                class="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200"
                :class="episode.number === selectedEpisode?.number
                  ? 'border-l-2 border-am-cyan bg-[oklch(0.86_0.16_200/0.15)] text-am-text shadow-glow-cyan'
                  : 'bg-[oklch(0.20_0.03_290)] text-am-text2 hover:bg-[oklch(0.24_0.03_290)] hover:text-am-text'"
              >
                <span
                  class="w-8 flex-none font-smono text-[11px]"
                  :class="episode.number === selectedEpisode?.number ? 'text-am-cyan' : 'text-am-text3'"
                >{{ String(episode.number).padStart(2, '0') }}</span>
                <span class="min-w-0 flex-1 truncate text-[12px] font-semibold">{{ episode.title }}</span>
                <Icon
                  name="lucide:play"
                  class="flex-none text-[12px]"
                  :class="episode.number === selectedEpisode?.number ? 'text-am-cyan' : 'text-am-text3'"
                />
              </NuxtLink>
            </div>
          </div>

          <div v-else class="rounded-xl bg-am-tile px-4 py-5 text-center font-smono text-[11px] leading-5 text-am-text3">
            No episodes returned for this title.
          </div>
        </section>
      </div>

      <!-- Zone B: Episode info + Discussion -->
      <div class="mt-5 grid grid-cols-[1.5fr_1fr] gap-4 max-[760px]:grid-cols-1">

        <!-- Episode info card -->
        <article class="rounded-card border border-[oklch(0.42_0.05_285/0.22)] bg-am-tile p-5 shadow-card">
          <div class="mb-3 flex items-center gap-2 font-smono text-[9px] tracking-[2px] text-am-cyan">
            <span class="h-1.5 w-1.5 animate-amBlink rounded-full bg-am-cyan" />
            NOW PLAYING
          </div>

          <div class="mb-4 flex items-center gap-2 text-[15px] font-bold">
            <Icon name="lucide:info" class="text-am-cyan" />Episode information
          </div>

          <div v-if="episodeInfoPending" class="space-y-3">
            <div class="h-6 w-2/3 animate-amBlink rounded bg-[oklch(0.24_0.03_290)]" />
            <div class="h-4 w-1/2 animate-amBlink rounded bg-[oklch(0.24_0.03_290)]" />
            <div class="h-20 animate-amBlink rounded bg-[oklch(0.24_0.03_290)]" />
          </div>

          <template v-else-if="episodeInfo?.episode">
            <h2 class="text-[20px] font-bold leading-snug">
              {{ episodeInfo.episode.title }}
            </h2>
            <p v-if="episodeInfo.episode.titleRomanji" class="mt-1 text-[12px] text-am-text2">
              {{ episodeInfo.episode.titleRomanji }}
            </p>
            <p v-if="episodeInfo.episode.titleJapanese" class="mt-0.5 font-jp text-[11px] text-am-text3">
              {{ episodeInfo.episode.titleJapanese }}
            </p>

            <div class="mt-4 flex flex-wrap gap-2 font-smono text-[10px]">
              <span v-if="episodeInfo.episode.durationLabel" class="inline-flex items-center gap-1.5 rounded-lg bg-[oklch(0.86_0.16_200/0.1)] px-3 py-2 text-am-cyan">
                <Icon name="lucide:clock" />{{ episodeInfo.episode.durationLabel }}
              </span>
              <span v-if="episodeInfo.episode.airedLabel" class="inline-flex items-center gap-1.5 rounded-lg bg-[oklch(0.88_0.19_135/0.1)] px-3 py-2 text-am-green">
                <Icon name="lucide:calendar-days" />{{ episodeInfo.episode.airedLabel }}
              </span>
              <span v-if="episodeInfo.episode.filler" class="inline-flex items-center gap-1.5 rounded-lg bg-[oklch(0.82_0.12_70/0.14)] px-3 py-2 text-am-amber">
                <Icon name="lucide:skip-forward" class="text-[10px]" />Filler
              </span>
              <span v-if="episodeInfo.episode.recap" class="inline-flex items-center gap-1.5 rounded-lg bg-[oklch(0.6_0.03_285/0.18)] px-3 py-2 text-am-text2">
                <Icon name="lucide:rotate-ccw" class="text-[10px]" />Recap
              </span>
            </div>

            <p v-if="episodeInfo.episode.synopsis" class="mt-4 text-[13px] leading-6 text-am-text2">
              {{ episodeInfo.episode.synopsis }}
            </p>
            <p v-else class="mt-4 font-smono text-[11px] text-am-text3">
              No synopsis is available for this episode.
            </p>

            <a
              v-if="episodeInfo.episode.url"
              :href="episodeInfo.episode.url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-4 inline-flex items-center gap-1.5 font-smono text-[10px] text-am-cyan transition-colors hover:text-am-text"
            >
              View on MyAnimeList <Icon name="lucide:external-link" />
            </a>
          </template>

          <p v-else class="font-smono text-[11px] leading-5 text-am-text3">
            {{ episodeInfo?.message || (episodeInfoError ? 'Could not load episode information.' : 'No additional episode information is available.') }}
          </p>
        </article>

        <!-- Comments card -->
        <article class="relative overflow-hidden rounded-card border border-[oklch(0.42_0.05_285/0.22)] bg-am-tile p-5 shadow-card">
          <Icon name="lucide:message-square" class="pointer-events-none absolute -right-4 -top-4 text-[100px] text-[oklch(0.78_0.18_350/0.06)]" />
          <div class="relative">
            <div class="mb-4">
              <div class="flex items-center gap-2 text-[15px] font-bold">
                <Icon name="lucide:messages-square" class="text-am-magenta2" />Discussion
              </div>
              <span class="mt-1 block font-smono text-[10px] text-am-text3">From MyAnimeList forums</span>
            </div>

            <div v-if="episodeInfoPending" class="space-y-3">
              <div class="h-14 animate-amBlink rounded bg-[oklch(0.24_0.03_290)]" />
              <div class="h-10 animate-amBlink rounded bg-[oklch(0.24_0.03_290)]" />
            </div>

            <template v-else-if="episodeInfo?.discussion">
              <div class="flex items-end gap-2">
                <span class="text-[36px] font-bold leading-none text-am-magenta2">{{ episodeInfo.discussion.comments }}</span>
                <span class="pb-1 font-smono text-[10px] uppercase tracking-wide text-am-text3">comments</span>
              </div>

              <div class="mt-4 rounded-xl bg-[oklch(0.17_0.025_290)] p-4">
                <h3 class="text-[13px] font-bold leading-5">{{ episodeInfo.discussion.title }}</h3>
                <p class="mt-1.5 font-smono text-[10px] leading-5 text-am-text3">
                  Started by {{ episodeInfo.discussion.authorUsername || 'a MyAnimeList user' }}
                  <template v-if="episodeInfo.discussion.dateLabel"> · {{ episodeInfo.discussion.dateLabel }}</template>
                </p>
                <p v-if="episodeInfo.discussion.lastComment?.authorUsername" class="mt-1 font-smono text-[10px] leading-5 text-am-text2">
                  Latest: {{ episodeInfo.discussion.lastComment.authorUsername }}
                  <template v-if="episodeInfo.discussion.lastComment.dateLabel"> · {{ episodeInfo.discussion.lastComment.dateLabel }}</template>
                </p>
              </div>

              <a
                :href="episodeInfo.discussion.url"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-am-magenta2 bg-[oklch(0.78_0.18_350/0.1)] py-2.5 font-smono text-[10px] text-am-magenta2 transition-colors hover:bg-[oklch(0.78_0.18_350/0.18)] hover:text-am-text"
              >
                Read discussion on MyAnimeList <Icon name="lucide:external-link" />
              </a>
            </template>

            <div v-else class="flex flex-col items-center gap-3 py-6 text-center">
              <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[oklch(0.78_0.18_350/0.12)]">
                <Icon name="lucide:message-square-dashed" class="text-[22px] text-am-magenta2" />
              </div>
              <p class="font-smono text-[11px] leading-5 text-am-text3">
                No MyAnimeList discussion thread<br />for episode {{ episodeNumber }} yet.
              </p>
              <a
                v-if="episodeInfo?.episode?.url"
                :href="episodeInfo.episode.url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 font-smono text-[10px] text-am-magenta2 transition-colors hover:text-am-text"
              >
                Discuss on MyAnimeList <Icon name="lucide:external-link" />
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
