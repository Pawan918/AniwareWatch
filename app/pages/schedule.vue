<script setup lang="ts">
import { useAnimeLatestEpisodesStore } from '~/stores/anime/latestEpisodes'
import { useAnimeScheduleStore } from '~/stores/anime/schedule'
import { useAnimeUpcomingStore } from '~/stores/anime/upcoming'

const schedule = useAnimeScheduleStore()
const latest = useAnimeLatestEpisodesStore()
const upcoming = useAnimeUpcomingStore()

// allSettled so SSR awaits all three sections; each keeps its own loading/error and
// surfaces its own error+refresh via <AsyncSection>, so one failing doesn't blank the rest.
await Promise.allSettled([schedule.fetchWeek(), latest.fetchLatest(), upcoming.fetchUpcoming(1)])

const navItems = [
  { key: 'week', label: 'This Week' },
  { key: 'latest', label: 'Latest Episodes' },
  { key: 'upcoming', label: 'Upcoming' }
]

// Shared by the upcoming skeleton and the loaded grid so the two can never drift apart.
const CARD_GRID = 'grid grid-cols-3 gap-[18px] max-[860px]:grid-cols-2 max-[540px]:grid-cols-1'

// Local date — depends on the viewer's timezone, so it only renders client-side.
const todayLabel = computed(() =>
  new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
)

async function onUpcomingPageChange(page: number) {
  try {
    await upcoming.fetchUpcoming(page)
    // Upcoming is the last section — jumping to the page top would strand the
    // user at "This Week". scroll-mt on the wrapper handles the sticky offset.
    document.getElementById('upcoming')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } catch {
    // Error state is rendered by the template.
  }
}

useHead({ title: 'Animeter — schedule, latest episodes & upcoming anime' })
</script>

<template>
  <div class="page-shell">
    <div class="flex flex-wrap items-center gap-4 border-b border-am-line px-[26px] py-5">
      <div class="text-[19px] font-bold">
        Schedule <span class="text-am-cyan">· <ClientOnly>{{ todayLabel }}</ClientOnly></span>
      </div>
      <span class="ml-auto font-smono text-[11px] text-am-text3">all times local</span>
    </div>

    <AnimeDetailNav :items="navItems" />

    <div id="week" class="scroll-mt-[125px]">
      <AnimeDetailSection>
        <BaseSectionHeader icon="lucide:calendar-clock" title="This Week" meta="next 7 days" />
        <ScheduleWeekSection />
      </AnimeDetailSection>
    </div>

    <div id="latest" class="scroll-mt-[125px]">
      <AnimeDetailSection>
        <BaseSectionHeader icon="lucide:tv-minimal-play" title="Latest Episodes" meta="last 48h" />
        <ScheduleLatestList :limit="24" />
      </AnimeDetailSection>
    </div>

    <div id="upcoming" class="scroll-mt-[125px]">
      <AnimeDetailSection :divider="false">
        <BaseSectionHeader icon="lucide:sparkles" title="Upcoming Anime" meta="by popularity" />

        <AsyncSection
          :loading="upcoming.loading"
          :error="upcoming.error"
          :empty="!upcoming.items.length"
          error-text="Couldn't load upcoming anime."
          @retry="() => upcoming.fetchUpcoming(upcoming.response?.page ?? 1, { force: true }).catch(() => {})"
        >
          <template #loading>
            <div :class="CARD_GRID">
              <BaseSkeleton v-for="n in 12" :key="n" tone="row" rounded="xl" class="aspect-[3/4]" />
            </div>
          </template>

          <template #empty>
            <BaseEmptyState icon="lucide:cloud-off" tone="muted" size="md" class="py-[40px]">
              No upcoming anime to show right now.
            </BaseEmptyState>
          </template>

          <div :class="CARD_GRID">
            <AnimeListCard v-for="card in upcoming.items" :key="card.id" :card="card" />
          </div>
        </AsyncSection>

        <Pagination
          v-if="upcoming.response"
          :page="upcoming.response.page"
          :per-page="upcoming.response.perPage"
          :total="upcoming.response.total"
          :last-page="upcoming.response.lastPage"
          :has-next-page="upcoming.response.hasNextPage"
          @change="onUpcomingPageChange"
        />
      </AnimeDetailSection>
    </div>
  </div>
</template>
