<script setup lang="ts">
import { computed } from 'vue'
import type { AnimeCard } from '#shared/anime'
import { toLibrarySnapshot } from '~/utils/library'
import { useLibraryStore } from '~/stores/library'

// Card-hover bookmark: one click saves to Plan to Watch. Lives inside the
// hover panel which is pointer-events-none within a card-wide NuxtLink, so it
// re-enables pointer events on itself and swallows the click. Toggling off is
// only allowed while the entry is still ptw — anything with progress/score is
// protected from a stray hover flick. Render inside <ClientOnly>.
const props = defineProps<{ card: AnimeCard }>()

const library = useLibraryStore()
const entry = computed(() => library.entryOf(props.card.id))

const label = computed(() => {
  if (!entry.value) return 'Save to Plan to Watch'
  if (entry.value.status === 'ptw') return 'Remove from Plan to Watch'
  return `In library · ${entry.value.status === 'watching' ? 'Watching' : entry.value.status === 'completed' ? 'Completed' : 'Dropped'}`
})

function onClick() {
  if (!entry.value) library.add(toLibrarySnapshot(props.card), 'ptw')
  else if (entry.value.status === 'ptw') library.remove(props.card.id)
  // other statuses: no-op — never destroy tracked progress from a hover panel
}
</script>

<template>
  <button
    type="button"
    class="pointer-events-auto inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-sm transition-colors"
    :class="entry
      ? 'border-[oklch(0.86_0.16_200/0.5)] bg-[oklch(0.86_0.16_200/0.18)] text-am-cyan'
      : 'border-am-line2 bg-[oklch(0.16_0.025_285/0.65)] text-am-text2 hover:text-am-cyan'"
    :title="label"
    :aria-label="label"
    @click.prevent.stop="onClick"
  >
    <Icon :name="entry ? 'lucide:bookmark-check' : 'lucide:bookmark'" class="text-[13px]" />
  </button>
</template>
