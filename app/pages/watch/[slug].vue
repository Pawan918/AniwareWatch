<script setup lang="ts">
import type { AnimeEpisodeDetailResponse, AnimeWatchResponse, WatchLanguage } from '#shared/anime'
import { clampEpisodeNumber, normalizeWatchLanguage } from '#shared/anime'

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const episodeNumber = computed(() => clampEpisodeNumber(route.query.episode))
const language = computed(() => normalizeWatchLanguage(route.query.language))

const { data: watchData, pending, error } = await useFetch<AnimeWatchResponse>(
  () => `/api/watch/${slug.value}`,
  {
    query: computed(() => ({
      episode: episodeNumber.value,
      language: language.value
    }))
  }
)

const episodes = computed(() => watchData.value?.episodes ?? [])
const selectedEpisode = computed(() => watchData.value?.selectedEpisode ?? null)
const embedUrl = computed(() => watchData.value?.embedUrl ?? '')

const backToDetail = computed(() => {
  const id = watchData.value?.animeId
  return id != null ? `/anime/${id}` : '/'
})

function episodeRoute(episode: number, nextLanguage: WatchLanguage = language.value) {
  return {
    path: `/watch/${slug.value}`,
    query: { episode, language: nextLanguage }
  }
}

function languageRoute(nextLanguage: WatchLanguage) {
  return episodeRoute(episodeNumber.value, nextLanguage)
}

// Per-episode synopsis + forum discussion, client-only so SSR never blocks on Jikan.
const episodeInfoPath = computed(() =>
  `/api/anime/${watchData.value?.animeId || 0}/episodes/${episodeNumber.value}`
)
const {
  data: episodeInfo,
  pending: episodeInfoPending,
  error: episodeInfoError
} = useLazyFetch<AnimeEpisodeDetailResponse>(episodeInfoPath, { server: false })

useHead(() => ({
  title: watchData.value
    ? `${watchData.value.title} episode ${selectedEpisode.value?.number ?? episodeNumber.value} - Animeter`
    : 'Watch - Animeter'
}))
</script>

<template>
  <div class="rounded-card bg-am-bg font-grotesk text-am-text shadow-card">
    <WatchHeader
      :title="watchData?.title || 'Watch'"
      :back-to="backToDetail"
      :episode-number="selectedEpisode?.number ?? null"
      :provider="watchData?.provider ?? null"
      :server="watchData?.server ?? null"
    />

    <div class="p-[22px] max-[640px]:p-4">
      <!-- Zone A: Video + Episode sidebar -->
      <div class="grid grid-cols-[1fr_340px] items-start gap-5 max-[960px]:grid-cols-1">
        <WatchPlayer
          :embed-url="embedUrl"
          :pending="pending"
          :unavailable="!!error || !embedUrl"
          :unavailable-message="watchData?.message || 'Could not load this episode source.'"
          :title="watchData?.title || 'Loading'"
          :episode-number="selectedEpisode?.number ?? null"
          :language="language"
          :language-route="languageRoute"
        />
        <WatchEpisodeBrowser
          :episodes="episodes"
          :pending="pending"
          :episode-number="episodeNumber"
          :selected-number="selectedEpisode?.number ?? null"
          :episode-route="episodeRoute"
        />
      </div>

      <!-- Zone B: Episode info + Discussion -->
      <div class="mt-5 grid grid-cols-[1.5fr_1fr] gap-4 max-[760px]:grid-cols-1">
        <WatchEpisodeInfo
          :info="episodeInfo ?? null"
          :pending="episodeInfoPending"
          :error="!!episodeInfoError"
        />
        <WatchDiscussion
          :discussion="episodeInfo?.discussion ?? null"
          :pending="episodeInfoPending"
          :episode-number="episodeNumber"
          :episode-url="episodeInfo?.episode?.url ?? null"
        />
      </div>
    </div>
  </div>
</template>
