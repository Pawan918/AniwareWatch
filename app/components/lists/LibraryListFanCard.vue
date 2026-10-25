<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { CustomList, LibraryTitleSnapshot } from '~/utils/library'

// Custom-list card: three fanned covers (stripe placeholders when the list has
// fewer titles), name, count + updated meta, ⋯ menu with Rename (inline input)
// and two-step Delete. Click selects the list (opens the titles panel).
const props = defineProps<{
  list: CustomList
  covers: LibraryTitleSnapshot[] // first 3 titles, may be shorter
  active: boolean
}>()
const emit = defineEmits<{ select: []; rename: [name: string]; delete: [] }>()

const { open, toggle, close, containerRef } = usePopover()

const renaming = ref(false)
const draftName = ref('')
const confirmingDelete = ref(false)
watch(open, (o) => { if (!o) confirmingDelete.value = false })

// Fan geometry: left tilted −5°, middle raised + shadowed on top, right +5°.
const FAN = [
  { left: '0px', top: '6px', rotate: '-5deg', z: 1, shadow: false },
  { left: '30px', top: '2px', rotate: '0deg', z: 2, shadow: true },
  { left: '60px', top: '6px', rotate: '5deg', z: 1, shadow: false }
]
// Stripe placeholder hues cycle so empty fans still look composed.
const PLACEHOLDER_HUES = [350, 200, 135]

const renameInput = ref<HTMLInputElement | null>(null)
function startRename() {
  draftName.value = props.list.name
  renaming.value = true
  close()
  nextTick(() => renameInput.value?.focus())
}
function commitRename() {
  renaming.value = false
  if (draftName.value.trim() && draftName.value.trim() !== props.list.name) emit('rename', draftName.value)
}
function onDelete() {
  if (!confirmingDelete.value) {
    confirmingDelete.value = true
    return
  }
  close()
  emit('delete')
}
</script>

<template>
  <div
    class="cursor-pointer rounded-[14px] border bg-am-surface p-3.5 transition-[transform,border-color] duration-150 hover:-translate-y-0.5"
    :class="active ? 'border-[oklch(0.86_0.16_200/0.5)]' : 'border-am-line'"
    @click="emit('select')"
  >
    <div class="relative mb-3 h-[88px]">
      <template v-for="(pos, i) in FAN" :key="i">
        <AnimeCover
          v-if="covers[i]"
          :src="covers[i].cover"
          :alt="covers[i].title"
          :color="covers[i].color"
          width="112"
          height="152"
          quality="70"
          densities="1x"
          class="absolute h-[76px] w-[56px] overflow-hidden rounded-lg bg-stripe-cover shadow-inset-cover"
          :style="{ left: pos.left, top: pos.top, transform: `rotate(${pos.rotate})`, zIndex: pos.z, boxShadow: pos.shadow ? '0 6px 16px rgba(4,3,18,.5)' : undefined }"
        />
        <div
          v-else
          class="absolute h-[76px] w-[56px] rounded-lg shadow-inset-cover"
          :style="{
            left: pos.left, top: pos.top, transform: `rotate(${pos.rotate})`, zIndex: pos.z,
            background: `repeating-linear-gradient(135deg, oklch(0.28 0.05 ${PLACEHOLDER_HUES[i]}) 0 7px, oklch(0.22 0.04 ${PLACEHOLDER_HUES[i]}) 7px 14px)`
          }"
        />
      </template>
    </div>

    <input
      v-if="renaming"
      ref="renameInput"
      v-model="draftName"
      type="text"
      class="w-full rounded-lg border border-am-cyan bg-am-tile2 px-2 py-1 text-[13px] font-bold text-am-text focus:outline-none"
      @click.stop
      @keydown.enter="commitRename"
      @keydown.escape="renaming = false"
      @blur="commitRename"
    >
    <div v-else class="truncate text-[13.5px] font-bold">{{ list.name }}</div>

    <div class="mt-1.5 flex items-center justify-between">
      <span class="font-smono text-[10.5px] text-am-text3">
        {{ list.titleIds.length }} {{ list.titleIds.length === 1 ? 'title' : 'titles' }} · {{ relativeUpdatedLabel(list.updatedAt) }}
      </span>
      <div ref="containerRef" class="relative" @click.stop>
        <button
          type="button"
          class="cursor-pointer rounded-md px-1.5 py-0.5 text-[13px] leading-none text-am-text3 transition-colors hover:text-am-text"
          aria-label="List options"
          @click="toggle"
        >⋯</button>
        <div v-if="open" class="absolute right-0 top-[calc(100%+4px)] z-[70] w-[160px] rounded-xl border border-am-line2 bg-am-surface p-1.5 shadow-pop">
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-[7px] text-left text-[12px] text-am-text2 hover:bg-am-row2 hover:text-am-text" @click="startRename">
            <Icon name="lucide:pencil" class="text-[12px]" />Rename
          </button>
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-[7px] text-left text-[12px] text-am-magenta2 hover:bg-am-row2" @click="onDelete">
            <Icon name="lucide:trash-2" class="text-[12px]" />{{ confirmingDelete ? 'Confirm delete' : 'Delete list' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
