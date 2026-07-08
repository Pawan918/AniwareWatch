<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Horizontal scroll track with prev/next arrows. Consumers drop fixed-width items
// into the default slot; `trackClass` sets the track's layout (snap flex row by
// default; ScheduleLatestGrid passes its two-row grid). SSR-safe: scroll geometry
// is only read after mount, so the server render is deterministic.
// Arrows always disable at the edges (and both disable when nothing overflows);
// the variant only decides how a disabled arrow looks:
// - variant 'default': arrows fade out at the edges (styling echoes Pagination.vue).
// - variant 'cyan': arrows stay visible but dim at the edges (ScheduleLatestGrid
//   recipe) — pair with :edge-fade="false".
const props = withDefaults(defineProps<{
  trackClass?: string
  variant?: 'default' | 'cyan'
  edgeFade?: boolean
  scrollRatio?: number
  prevLabel?: string
  nextLabel?: string
}>(), {
  trackClass: 'flex snap-x snap-mandatory gap-[14px]',
  variant: 'default',
  edgeFade: true,
  scrollRatio: 0.8,
  prevLabel: 'Scroll left',
  nextLabel: 'Scroll right'
})

const track = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)

function update() {
  const el = track.value
  if (!el) return
  atStart.value = el.scrollLeft <= 1
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
}

function scrollByDir(dir: 1 | -1) {
  const el = track.value
  if (el) el.scrollBy({ left: dir * el.clientWidth * props.scrollRatio, behavior: 'smooth' })
}

// Track scroll edges so the prev/next arrows disable when there's nowhere to go.
let ro: ResizeObserver | null = null
onMounted(() => {
  const el = track.value
  if (!el) return
  update()
  el.addEventListener('scroll', update, { passive: true })
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(update)
    ro.observe(el)
  }
})
onBeforeUnmount(() => {
  track.value?.removeEventListener('scroll', update)
  ro?.disconnect()
})

const ARROWS = {
  default: {
    base: 'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-am-line2 bg-[oklch(0.2_0.03_290/0.88)] font-smono text-[15px] text-am-text2 backdrop-blur-sm transition-opacity hover:text-am-text disabled:pointer-events-none disabled:opacity-0 cursor-pointer',
    prev: '-left-1',
    next: '-right-1',
    icon: ''
  },
  cyan: {
    base: 'absolute top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-am-line2 bg-[oklch(0.2_0.03_290/0.7)] text-am-cyan shadow-card backdrop-blur-sm transition hover:bg-[oklch(0.2_0.03_290/0.85)] hover:shadow-glow-cyan disabled:pointer-events-none disabled:opacity-35 disabled:text-am-text3 disabled:shadow-none',
    prev: 'left-1.5',
    next: 'right-1.5',
    icon: 'text-[18px]'
  }
} as const
</script>

<template>
  <div class="relative">
    <button
      type="button"
      :class="[ARROWS[variant].base, ARROWS[variant].prev]"
      :disabled="atStart"
      :aria-label="prevLabel"
      @click="scrollByDir(-1)"
    ><Icon name="lucide:chevron-left" :class="ARROWS[variant].icon" /></button>

    <div
      ref="track"
      class="no-scrollbar overflow-x-auto scroll-smooth pb-1"
      :class="trackClass"
    >
      <slot />
    </div>

    <button
      type="button"
      :class="[ARROWS[variant].base, ARROWS[variant].next]"
      :disabled="atEnd"
      :aria-label="nextLabel"
      @click="scrollByDir(1)"
    ><Icon name="lucide:chevron-right" :class="ARROWS[variant].icon" /></button>
  </div>
</template>
