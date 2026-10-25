<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { LibraryEntry, LibraryStatus, LibraryTitleSnapshot } from '~/utils/library'
import { LIBRARY_STATUSES } from '~/utils/library'
import { useLibraryStore } from '~/stores/library'

// Row overflow menu (⋯): move between statuses, toggle custom-list membership,
// remove from library (two-step confirm — the button relabels itself).
const props = defineProps<{
  entry: LibraryEntry
  snap: LibraryTitleSnapshot
}>()

const library = useLibraryStore()
const { open, toggle, close, containerRef } = usePopover()

const confirmingRemove = ref(false)
watch(open, (o) => { if (!o) confirmingRemove.value = false })

const otherStatuses = computed(() => LIBRARY_STATUSES.filter(s => s.key !== props.entry.status))
const inListIds = computed(() => new Set(library.listsContaining(props.entry.id).map(l => l.id)))

function moveTo(status: LibraryStatus) {
  library.setStatus(props.entry.id, status)
  close()
}
function toggleList(listId: string) {
  if (inListIds.value.has(listId)) library.removeFromList(listId, props.entry.id)
  else library.addToList(listId, props.snap)
}
function removeEntry() {
  if (!confirmingRemove.value) {
    confirmingRemove.value = true
    return
  }
  library.remove(props.entry.id)
  close()
}

const menuItem = 'flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-[7px] text-left text-[12px] text-am-text2 transition-colors hover:bg-am-row2 hover:text-am-text'
</script>

<template>
  <div ref="containerRef" class="relative">
    <button
      type="button"
      class="cursor-pointer rounded-lg border border-am-line2 bg-[oklch(0.22_0.03_285)] px-2 py-1.5 text-[13px] leading-none text-am-text2 transition-colors hover:text-am-text"
      aria-label="More actions"
      @click="toggle"
    >⋯</button>

    <div
      v-if="open"
      class="absolute right-0 top-[calc(100%+6px)] z-[70] w-[210px] rounded-xl border border-am-line2 bg-am-surface p-2 shadow-pop"
    >
      <div class="px-2.5 pb-1 pt-1.5 font-smono text-[9px] tracking-[1.5px] text-am-text3">MOVE TO</div>
      <button v-for="s in otherStatuses" :key="s.key" type="button" :class="menuItem" @click="moveTo(s.key)">
        <Icon name="lucide:corner-down-right" class="text-[12px] text-am-text3" />{{ s.label }}
      </button>

      <template v-if="library.lists.length">
        <div class="mt-1 border-t border-am-line px-2.5 pb-1 pt-2 font-smono text-[9px] tracking-[1.5px] text-am-text3">LISTS</div>
        <button v-for="list in library.lists" :key="list.id" type="button" :class="menuItem" @click="toggleList(list.id)">
          <Icon :name="inListIds.has(list.id) ? 'lucide:square-check' : 'lucide:square'" :class="inListIds.has(list.id) ? 'text-am-cyan' : 'text-am-text3'" class="text-[13px]" />
          <span class="truncate">{{ list.name }}</span>
        </button>
      </template>

      <div class="mt-1 border-t border-am-line pt-1">
        <button type="button" :class="menuItem" class="text-am-magenta2" @click.stop="removeEntry">
          <Icon name="lucide:trash-2" class="text-[13px]" />{{ confirmingRemove ? 'Confirm remove' : 'Remove from library' }}
        </button>
      </div>
    </div>
  </div>
</template>
