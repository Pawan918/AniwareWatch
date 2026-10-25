<script setup lang="ts">
import { nextTick, ref } from 'vue'

// The dashed "+ New list" card — clicking swaps in an inline name input;
// Enter (or blur with text) creates the list.
const emit = defineEmits<{ create: [name: string] }>()

const editing = ref(false)
const name = ref('')
const input = ref<HTMLInputElement | null>(null)

function start() {
  editing.value = true
  nextTick(() => input.value?.focus())
}
function commit() {
  const trimmed = name.value.trim()
  editing.value = false
  if (trimmed) emit('create', trimmed)
  name.value = ''
}
</script>

<template>
  <button
    v-if="!editing"
    type="button"
    class="flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border border-dashed border-[oklch(0.45_0.05_285/0.5)] transition-colors hover:border-[oklch(0.86_0.16_200/0.6)]"
    @click="start"
  >
    <span class="font-smono text-[13px] font-bold text-am-cyan">+ New list</span>
    <span class="font-smono text-[10px] text-am-text3">curate your own ranking</span>
  </button>
  <div
    v-else
    class="flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-[oklch(0.86_0.16_200/0.6)] px-4"
  >
    <input
      ref="input"
      v-model="name"
      type="text"
      placeholder="List name…"
      class="w-full rounded-lg border border-am-line2 bg-am-tile2 px-2.5 py-1.5 text-center font-smono text-[12px] text-am-text placeholder:text-am-text3 focus:border-am-cyan focus:outline-none"
      @keydown.enter="commit"
      @keydown.escape="editing = false; name = ''"
      @blur="commit"
    >
    <span class="font-smono text-[9.5px] text-am-text3">Enter to create</span>
  </div>
</template>
