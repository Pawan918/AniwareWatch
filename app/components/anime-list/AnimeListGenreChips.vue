<script setup lang="ts">
const props = defineProps<{
  genres: string[]
  selected: string[]
  sortDir: 'desc' | 'asc'
}>()

const emit = defineEmits<{
  (e: 'apply', genres: string[]): void
  (e: 'toggleSort'): void
}>()

const open = ref(false)
// Staged selection: chips inside the panel only mutate this; nothing is fetched
// until OK. Closing without OK discards it (pending re-syncs on next open).
const pending = ref<string[]>([])
const root = ref<HTMLElement | null>(null)

// Trigger summary of the APPLIED selection, e.g. "All" / "Action" / "Action +2".
const summary = computed(() => {
  if (!props.selected.length) return 'All'
  const [first, ...rest] = props.selected
  return rest.length ? `${first} +${rest.length}` : first
})

function toggleOpen() {
  open.value = !open.value
  if (open.value) pending.value = [...props.selected]
}

function togglePending(genre: string) {
  pending.value = pending.value.includes(genre)
    ? pending.value.filter(g => g !== genre)
    : [...pending.value, genre]
}

function apply() {
  open.value = false
  emit('apply', [...pending.value])
}

function onPointerDown(event: PointerEvent) {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown))
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 border-b border-am-line py-[15px] font-grotesk">
    <div ref="root" class="relative">
      <span
        class="flex cursor-pointer items-center gap-1.5 rounded-lg bg-am-search px-3 py-[7px] font-smono text-[11.5px] text-am-text2"
        role="button"
        tabindex="0"
        aria-haspopup="true"
        :aria-expanded="open"
        :title="selected.length > 1 ? selected.join(', ') : undefined"
        @click="toggleOpen"
        @keydown.enter="toggleOpen"
        @keydown.esc="open = false"
      >
        <Icon name="lucide:sliders-horizontal" class="text-[13px] text-am-cyan" />
        Genres: <span class="text-am-cyan">{{ summary }}</span>
        <Icon :name="open ? 'lucide:chevron-up' : 'lucide:chevron-down'" class="text-[13px]" />
      </span>

      <div
        v-if="open"
        class="absolute left-0 top-[calc(100%+8px)] z-50 w-[420px] max-w-[86vw] rounded-card border border-[oklch(0.42_0.05_285/0.3)] bg-am-surface p-4 shadow-pop"
        @keydown.esc="open = false"
      >
        <div class="flex flex-wrap gap-2">
          <BaseToggleButton
            v-for="genre in genres"
            :key="genre"
            :active="pending.includes(genre)"
            shape="pill"
            class="px-[14px] py-[7px] text-[12.5px]"
            @click="togglePending(genre)"
          >{{ genre }}</BaseToggleButton>
        </div>

        <div class="mt-4 flex items-center justify-between border-t border-am-line pt-3">
          <button
            type="button"
            class="cursor-pointer font-smono text-[11.5px] text-am-text3 transition-colors hover:text-am-text"
            @click="pending = []"
          >Clear</button>
          <button
            type="button"
            class="cursor-pointer rounded-lg bg-am-cyan px-4 py-[7px] font-grotesk text-[12px] font-bold text-am-ink shadow-glow-cyan"
            @click="apply"
          >OK</button>
        </div>
      </div>
    </div>

    <span
      class="ml-auto flex cursor-pointer items-center gap-1.5 rounded-lg bg-am-search px-3 py-[7px] font-smono text-[11.5px] text-am-text2"
      role="button"
      tabindex="0"
      @click="emit('toggleSort')"
      @keydown.enter="emit('toggleSort')"
    >
      Sort: MetaRank
      <Icon
        :name="sortDir === 'desc' ? 'lucide:arrow-down-wide-narrow' : 'lucide:arrow-up-narrow-wide'"
        class="text-[13px] text-am-cyan"
      />
    </span>
  </div>
</template>
