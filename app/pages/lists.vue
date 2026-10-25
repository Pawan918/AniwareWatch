<script setup lang="ts">
import { computed, ref } from 'vue'
import type { LibraryStatus } from '~/utils/library'
import { useLibraryStore } from '~/stores/library'

// /lists — My Library. Everything below the toolbar reads localStorage, so the
// whole body is client-rendered (<ClientOnly> with skeleton fallback); there is
// no fetch to await and no error/retry cycle — the CSR fallback IS the loader.
const library = useLibraryStore()

const activeTab = ref<LibraryStatus>('watching')
const rows = computed(() => library.rowsFor(activeTab.value))
const mode = computed(() => LIBRARY_MODE[activeTab.value])

// Header + rows share one grid recipe so the columns can never drift.
const GRID = 'grid grid-cols-[2.5fr_1.7fr_1.3fr_0.8fr_0.8fr_1.05fr] gap-4 min-w-[760px]'

// Toolbar meta: only stats we can derive honestly from stored data.
const meta = computed(() => {
  switch (activeTab.value) {
    case 'watching': {
      const n = library.episodesReadyCount()
      return n > 0 ? `${n} episode${n === 1 ? '' : 's'} ready` : rows.value.length ? 'all caught up' : ''
    }
    case 'completed': {
      const avg = library.avgScoreFor('completed')
      return avg ? `avg my score · ${avg}` : ''
    }
    case 'ptw':
      return rows.value.length ? `${rows.value.length} titles queued` : ''
    default:
      return ''
  }
})

const EMPTY_COPY: Record<LibraryStatus, string> = {
  watching: 'Nothing here yet — find something to watch and add it with the library button.',
  completed: 'No finished titles yet. They land here when you complete them.',
  ptw: 'Your queue is empty — bookmark titles from any card or detail page.',
  dropped: 'Nothing dropped. Long may it last.'
}

useHead({ title: 'My Library — Animeter' })
</script>

<template>
  <div class="page-shell overflow-hidden">
    <!-- Toolbar (SSR-safe, static apart from the client-only meta) -->
    <div class="flex flex-wrap items-center gap-4 border-b border-am-line px-[26px] py-5">
      <div class="text-[19px] font-bold">Lists · <span class="text-am-cyan">My Library</span></div>
      <ClientOnly>
        <span v-if="meta" class="ml-auto font-smono text-[11px] text-am-text3">{{ meta }}</span>
      </ClientOnly>
    </div>

    <ClientOnly>
      <!-- Storage problems surface here (quota, corrupt data, newer-version data). -->
      <div
        v-if="library.persistError"
        class="mx-[26px] mt-4 flex items-center gap-2 rounded-xl border border-[oklch(0.82_0.12_70/0.4)] bg-[oklch(0.82_0.12_70/0.08)] px-3.5 py-2.5 font-smono text-[11px] text-am-amber"
      >
        <Icon name="lucide:triangle-alert" class="flex-none" />{{ library.persistError }}
      </div>

      <LibraryStatusTabs v-model="activeTab" :counts="library.counts" />

      <div class="overflow-x-auto">
        <!-- Column header -->
        <div
          :class="GRID"
          class="border-y border-am-line px-[26px] py-3 font-smono text-[10.5px] tracking-[1px] text-am-text3"
        >
          <div>TITLE</div>
          <div>PROGRESS</div>
          <div>{{ mode.col3 }}</div>
          <div>MY SCORE</div>
          <div>METARANK</div>
          <div />
        </div>

        <!-- Rows -->
        <div v-if="rows.length" class="flex flex-col gap-1 px-[14px] pb-2 pt-2.5">
          <LibraryRow
            v-for="row in rows"
            :key="row.entry.id"
            :entry="row.entry"
            :snap="row.snap"
            :class="GRID"
          />
        </div>
        <BaseEmptyState v-else icon="lucide:bookmark" size="md" class="py-12">
          {{ EMPTY_COPY[activeTab] }}
          <template #actions>
            <BaseToggleButton :to="'/'" class="px-3.5 py-1.5 font-smono text-[11px]">Browse anime</BaseToggleButton>
          </template>
        </BaseEmptyState>
      </div>

      <div v-if="rows.length" class="flex items-center justify-between px-[26px] pb-5 pt-1.5">
        <span class="font-smono text-[11px] text-am-text3">
          Showing {{ rows.length }} of {{ library.counts[activeTab] }} · sorted by last updated
        </span>
      </div>

      <LibraryCustomListsSection />

      <!-- SSR/first-paint skeleton: tabs, rows, custom-list tiles -->
      <template #fallback>
        <div class="flex items-center gap-2 px-[26px] py-4">
          <BaseSkeleton v-for="n in 4" :key="n" tone="row2" rounded="xl" class="h-[30px] w-[110px]" />
          <BaseSkeleton tone="row2" rounded="xl" class="ml-auto h-[30px] w-[160px]" />
        </div>
        <div class="space-y-1.5 px-[14px] pb-4">
          <BaseSkeleton v-for="n in 6" :key="n" tone="row" rounded="xl" class="h-[68px]" />
        </div>
        <div class="grid grid-cols-4 gap-3.5 border-t border-am-line px-[26px] py-5 max-[980px]:grid-cols-3 max-[720px]:grid-cols-2 max-[480px]:grid-cols-1">
          <BaseSkeleton v-for="n in 4" :key="n" tone="tile" rounded="xl" class="h-[150px]" />
        </div>
      </template>
    </ClientOnly>
  </div>
</template>
