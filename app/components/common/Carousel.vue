<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Horizontal scroll-snap track with prev/next arrows. Consumers drop fixed-width,
// `snap-start` items into the default slot. SSR-safe: scroll geometry is only read
// after mount, so the server render is deterministic (prev disabled, next enabled).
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
  if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
}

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

// Disabled arrows fade out (nothing to scroll to). Styling echoes Pagination.vue.
const arrow = 'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[oklch(0.45_0.05_285/0.4)] bg-[oklch(0.2_0.03_290/0.88)] font-smono text-[15px] text-am-text2 backdrop-blur-sm transition-opacity hover:text-am-text disabled:pointer-events-none disabled:opacity-0 cursor-pointer'
</script>

<template>
  <div class="relative">
    <button
      type="button"
      :class="[arrow, '-left-1']"
      :disabled="atStart"
      aria-label="Scroll left"
      @click="scrollByDir(-1)"
    ><Icon name="lucide:chevron-left" /></button>

    <div
      ref="track"
      class="no-scrollbar flex snap-x snap-mandatory gap-[14px] overflow-x-auto scroll-smooth pb-1"
    >
      <slot />
    </div>

    <button
      type="button"
      :class="[arrow, '-right-1']"
      :disabled="atEnd"
      aria-label="Scroll right"
      @click="scrollByDir(1)"
    ><Icon name="lucide:chevron-right" /></button>
  </div>
</template>

<style scoped>
.no-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
