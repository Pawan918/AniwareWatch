<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Sticky in-page jump nav with scroll-spy. Items map to the `id` of each rendered
// section (set in pages/anime/[id].vue). Sticks just below the global AppHeader.
const props = defineProps<{ items: { key: string; label: string }[] }>()

const active = ref(props.items[0]?.key ?? '')
let observer: IntersectionObserver | null = null

function go(key: string) {
  const el = document.getElementById(key)
  if (!el) return
  active.value = key
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  // Activate a section once it's near the top of the viewport (just under header+nav).
  observer = new IntersectionObserver(
    entries => { for (const e of entries) if (e.isIntersecting) active.value = e.target.id },
    { rootMargin: '-125px 0px -68% 0px', threshold: 0 }
  )
  for (const it of props.items) {
    const el = document.getElementById(it.key)
    if (el) observer.observe(el)
  }
})
onBeforeUnmount(() => observer?.disconnect())

const base = 'whitespace-nowrap rounded-lg px-3 py-1.5 font-smono text-[12px] transition-colors cursor-pointer'
const on = 'bg-am-cyan text-am-ink'
const off = 'text-am-text2 hover:bg-am-tile hover:text-am-text'
</script>

<template>
  <nav class="sticky top-[72px] z-30 border-b border-[oklch(0.42_0.05_285/0.25)] bg-[oklch(0.185_0.03_285/0.92)] backdrop-blur-[10px]">
    <div class="no-scrollbar flex gap-1 overflow-x-auto px-[22px] py-2.5">
      <button
        v-for="it in items"
        :key="it.key"
        type="button"
        :class="[base, active === it.key ? on : off]"
        @click="go(it.key)"
      >{{ it.label }}</button>
    </div>
  </nav>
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
