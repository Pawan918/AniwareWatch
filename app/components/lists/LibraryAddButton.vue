<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { AnimeDetail } from '#shared/anime'
import { LIBRARY_STATUSES, toLibrarySnapshot } from '~/utils/library'
import type { LibraryStatus } from '~/utils/library'
import { useLibraryStore } from '~/stores/library'

// Detail-page entry point into the library: one-click "+ Watching" when
// untracked, status/lists menu behind the caret. Must render inside
// <ClientOnly> — everything here reads localStorage state.
const props = defineProps<{ anime: AnimeDetail }>()

const library = useLibraryStore()
const { open, toggle, close, containerRef } = usePopover()

const entry = computed(() => library.entryOf(props.anime.id))
const statusLabel = computed(() => LIBRARY_STATUSES.find(s => s.key === entry.value?.status)?.label ?? '')

const newListName = ref('')

// Snapshot freshness: a tracked title's episodesAired/statusTone update every
// time its detail page is opened, keeping the /lists glow row honest.
function refresh() {
  if (library.entryOf(props.anime.id)) library.refreshSnapshot(toLibrarySnapshot(props.anime))
}
onMounted(refresh)
watch(() => props.anime.id, refresh)

function addAs(status: LibraryStatus) {
  library.add(toLibrarySnapshot(props.anime), status)
  close()
}
function moveTo(status: LibraryStatus) {
  library.setStatus(props.anime.id, status)
  close()
}
function removeEntry() {
  library.remove(props.anime.id)
  close()
}
function toggleList(listId: string) {
  const inList = library.listsContaining(props.anime.id).some(l => l.id === listId)
  if (inList) library.removeFromList(listId, props.anime.id)
  else library.addToList(listId, toLibrarySnapshot(props.anime))
}
function createAndAdd() {
  const id = library.createList(newListName.value)
  if (id) {
    library.addToList(id, toLibrarySnapshot(props.anime))
    newListName.value = ''
  }
}

const inListIds = computed(() => new Set(library.listsContaining(props.anime.id).map(l => l.id)))

const menuItem = 'flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-[7px] text-left text-[12px] text-am-text2 transition-colors hover:bg-am-row2 hover:text-am-text'
</script>

<template>
  <div ref="containerRef" class="relative">
    <div class="flex">
      <!-- Primary segment -->
      <button
        v-if="!entry"
        type="button"
        class="inline-flex cursor-pointer items-center gap-1.5 rounded-l-lg border border-r-0 border-[oklch(0.86_0.16_200/0.35)] bg-[oklch(0.86_0.16_200/0.12)] px-3 py-[7px] font-smono text-[11px] font-bold text-am-cyan transition-colors hover:bg-[oklch(0.86_0.16_200/0.2)]"
        @click="addAs('watching')"
      >
        <Icon name="lucide:plus" />Watching
      </button>
      <button
        v-else
        type="button"
        class="inline-flex cursor-pointer items-center gap-1.5 rounded-l-lg border border-r-0 border-am-cyan bg-am-cyan px-3 py-[7px] font-smono text-[11px] font-bold text-am-ink shadow-glow-cyan"
        @click="toggle"
      >
        <Icon name="lucide:bookmark-check" />In library · {{ statusLabel }}
      </button>
      <!-- Caret segment -->
      <button
        type="button"
        class="inline-flex cursor-pointer items-center rounded-r-lg border border-am-line2 bg-am-tile2 px-2 py-[7px] text-[12px] text-am-text2 transition-colors hover:text-am-text"
        aria-label="Library options"
        @click="toggle"
      >
        <Icon :name="open ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
      </button>
    </div>

    <div
      v-if="open"
      class="absolute right-0 top-[calc(100%+6px)] z-[70] w-[230px] rounded-xl border border-am-line2 bg-am-surface p-2 shadow-pop"
    >
      <div class="px-2.5 pb-1 pt-1.5 font-smono text-[9px] tracking-[1.5px] text-am-text3">STATUS</div>
      <button
        v-for="s in LIBRARY_STATUSES"
        :key="s.key"
        type="button"
        :class="menuItem"
        @click="entry ? moveTo(s.key) : addAs(s.key)"
      >
        <Icon :name="entry?.status === s.key ? 'lucide:check-circle-2' : 'lucide:circle'" :class="entry?.status === s.key ? 'text-am-cyan' : 'text-am-text3'" class="text-[13px]" />
        {{ s.label }}
      </button>
      <button v-if="entry" type="button" :class="menuItem" class="text-am-magenta2" @click="removeEntry">
        <Icon name="lucide:trash-2" class="text-[13px]" />Remove from library
      </button>

      <div class="mt-1 border-t border-am-line pt-1">
        <div class="px-2.5 pb-1 pt-1.5 font-smono text-[9px] tracking-[1.5px] text-am-text3">LISTS</div>
        <button
          v-for="list in library.lists"
          :key="list.id"
          type="button"
          :class="menuItem"
          @click="toggleList(list.id)"
        >
          <Icon :name="inListIds.has(list.id) ? 'lucide:square-check' : 'lucide:square'" :class="inListIds.has(list.id) ? 'text-am-cyan' : 'text-am-text3'" class="text-[13px]" />
          <span class="truncate">{{ list.name }}</span>
        </button>
        <form class="mt-1 flex items-center gap-1.5 px-2.5 pb-1" @submit.prevent="createAndAdd">
          <input
            v-model="newListName"
            type="text"
            placeholder="+ New list"
            class="w-full rounded-lg border border-am-line2 bg-am-tile2 px-2 py-[5px] font-smono text-[11px] text-am-text placeholder:text-am-text3 focus:border-am-cyan focus:outline-none"
          >
          <button v-if="newListName.trim()" type="submit" class="cursor-pointer font-smono text-[11px] font-bold text-am-cyan">Add</button>
        </form>
      </div>
    </div>
  </div>
</template>
