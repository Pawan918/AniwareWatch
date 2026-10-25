<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLibraryStore } from '~/stores/library'

// "My custom lists": fan-cover cards + the New-list card, with an inline
// titles panel for the selected list.
const library = useLibraryStore()

const selectedId = ref<string | null>(null)
const selected = computed(() => library.lists.find(l => l.id === selectedId.value) ?? null)
const selectedTitles = computed(() =>
  selected.value
    ? selected.value.titleIds.flatMap((id) => {
        const snap = library.snapshotOf(id)
        return snap ? [snap] : []
      })
    : []
)

function coversFor(titleIds: number[]) {
  return titleIds.slice(0, 3).flatMap((id) => {
    const snap = library.snapshotOf(id)
    return snap ? [snap] : []
  })
}

function onCreate(name: string) {
  const id = library.createList(name)
  if (id) selectedId.value = id
}
function onDelete(listId: string) {
  if (selectedId.value === listId) selectedId.value = null
  library.deleteList(listId)
}
</script>

<template>
  <div class="border-t border-am-line px-[26px] pb-6 pt-5">
    <div class="mb-3.5 text-[15px] font-bold">My custom lists</div>

    <div class="grid grid-cols-4 gap-3.5 max-[980px]:grid-cols-3 max-[720px]:grid-cols-2 max-[480px]:grid-cols-1">
      <LibraryListFanCard
        v-for="list in library.lists"
        :key="list.id"
        :list="list"
        :covers="coversFor(list.titleIds)"
        :active="list.id === selectedId"
        @select="selectedId = selectedId === list.id ? null : list.id"
        @rename="library.renameList(list.id, $event)"
        @delete="onDelete(list.id)"
      />
      <LibraryNewListCard @create="onCreate" />
    </div>

    <LibraryListTitlesPanel
      v-if="selected"
      :list="selected"
      :titles="selectedTitles"
      @remove-title="library.removeFromList(selected.id, $event)"
      @close="selectedId = null"
    />
  </div>
</template>
