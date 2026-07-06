<script setup lang="ts">
import { computed } from 'vue'
import { useAnimeLatestEpisodesStore } from '~/stores/anime/latestEpisodes'

// /schedule feed: recently-aired episodes as rich rows, newest first. Ago-labels
// derive from airingAt against the reactive clock — never from AniList's
// timeUntilAiring, which goes stale under the server response cache.
const props = withDefaults(defineProps<{ limit?: number }>(), { limit: 24 })

const store = useAnimeLatestEpisodesStore()
const now = useNow(60_000)

const items = computed(() => store.entries.slice(0, props.limit))
</script>

<template>
  <ClientOnly>
    <AsyncSection
      :loading="store.loading"
      :error="store.error"
      :empty="!items.length"
      error-text="Couldn't load recent episodes."
      @retry="() => store.fetchLatest({ force: true }).catch(() => {})"
    >
      <template #loading>
        <div class="flex flex-col gap-2.5">
          <BaseSkeleton v-for="n in 4" :key="n" tone="row" rounded="xl" class="h-[108px]" />
        </div>
      </template>

      <template #empty>
        <BaseEmptyState icon="lucide:tv-minimal-play" size="md" class="py-[40px]">
          No recent episodes to show right now.
        </BaseEmptyState>
      </template>

      <div class="flex flex-col gap-2.5">
        <ScheduleEpisodeRow
          v-for="entry in items"
          :key="entry.id"
          :entry="entry"
          :to="watchRoute(entry.anime.id, entry.anime.title, entry.episode)"
          :time-label="airDateTimeLabel(entry.airingAt)"
          :badge-label="agoLabel(entry.airingAt, now)"
          badge-tone="neutral"
        />
      </div>
    </AsyncSection>

    <template #fallback>
      <div class="flex flex-col gap-2.5">
        <BaseSkeleton v-for="n in 4" :key="n" tone="row" rounded="xl" class="h-[108px]" />
      </div>
    </template>
  </ClientOnly>
</template>
