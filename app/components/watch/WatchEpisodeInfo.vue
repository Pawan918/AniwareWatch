<script setup lang="ts">
import type { AnimeEpisodeDetailResponse } from '#shared/anime'

const props = defineProps<{
  info: AnimeEpisodeDetailResponse | null
  pending: boolean
  // The episode-info fetch itself failed (as opposed to Jikan having no data).
  error: boolean
}>()

const fallbackMessage = computed(() =>
  props.info?.message
  || (props.error ? 'Could not load episode information.' : 'No additional episode information is available.')
)
</script>

<template>
  <!-- Episode info: full-width section content (the page wraps it in AnimeDetailSection) -->
  <article>
    <BaseSectionHeader icon="lucide:file-text" title="Episode details" :meta="info?.episode?.airedLabel" />

    <div v-if="pending" class="max-w-[820px] space-y-3">
      <BaseSkeleton class="h-6 w-2/3" />
      <BaseSkeleton class="h-4 w-1/2" />
      <BaseSkeleton class="h-20" />
    </div>

    <template v-else-if="info?.episode">
      <h2 class="text-[20px] font-bold leading-snug">
        {{ info.episode.title }}
      </h2>
      <p v-if="info.episode.titleRomanji" class="mt-1 text-[12px] text-am-text2">
        {{ info.episode.titleRomanji }}
      </p>
      <p v-if="info.episode.titleJapanese" class="mt-0.5 font-jp text-[11px] text-am-text3">
        {{ info.episode.titleJapanese }}
      </p>

      <div class="mt-4 flex flex-wrap gap-2">
        <BaseBadge v-if="info.episode.durationLabel" tone="cyan" size="md" icon="lucide:clock">{{ info.episode.durationLabel }}</BaseBadge>
        <BaseBadge v-if="info.episode.airedLabel" tone="green" size="md" icon="lucide:calendar-days">{{ info.episode.airedLabel }}</BaseBadge>
        <BaseBadge v-if="info.episode.filler" tone="amber" size="md" icon="lucide:skip-forward">Filler</BaseBadge>
        <BaseBadge v-if="info.episode.recap" tone="neutral" size="md" icon="lucide:rotate-ccw">Recap</BaseBadge>
      </div>

      <p v-if="info.episode.synopsis" class="mt-4 max-w-[820px] text-[13px] leading-6 text-am-text2">
        {{ info.episode.synopsis }}
      </p>
      <p v-else class="mt-4 font-smono text-[11px] text-am-text3">
        No synopsis is available for this episode.
      </p>

      <a
        v-if="info.episode.url"
        :href="info.episode.url"
        target="_blank"
        rel="noopener noreferrer"
        class="mt-4 inline-flex items-center gap-1.5 font-smono text-[10px] text-am-cyan transition-colors hover:text-am-text"
      >
        View on MyAnimeList <Icon name="lucide:external-link" />
      </a>
    </template>

    <p v-else class="font-smono text-[11px] leading-5 text-am-text3">
      {{ fallbackMessage }}
    </p>
  </article>
</template>
