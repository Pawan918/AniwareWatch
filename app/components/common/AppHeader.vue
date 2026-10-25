<script setup lang="ts">
const route = useRoute()

// Genres deep-links to the genre-chips section on the home page (id="genres"
// anchor on index.vue); Lists has its own /lists route.
const items = [
  { label: 'Browse', to: '/', key: 'browse', icon: 'lucide:layout-grid' },
  { label: 'Genres', to: '/#genres', key: 'genres', icon: 'lucide:tags' },
  { label: 'Schedule', to: '/schedule', key: 'schedule', icon: 'lucide:calendar-clock' },
  { label: 'Rankings', to: '/compare', key: 'rankings', icon: 'lucide:list-ordered' },
  { label: 'Lists', to: '/lists', key: 'lists', icon: 'lucide:bookmark' }
]

const activeKey = computed(() => {
  if (route.path.startsWith('/schedule')) return 'schedule'
  if (route.path.startsWith('/compare')) return 'rankings'
  if (route.path.startsWith('/lists')) return 'lists'
  if (route.path === '/') return route.hash === '#genres' ? 'genres' : 'browse'
  return ''
})

// Below 820px the inline nav is hidden; the hamburger opens an off-canvas drawer.
// The drawer is Teleported to <body> because the header's backdrop-filter creates a
// containing block that would otherwise trap `position: fixed` inside the header.
const menuOpen = ref(false)
watch(() => route.path, () => { menuOpen.value = false })

function closeOnEscape(e: KeyboardEvent) {
  if (e.key === 'Escape') menuOpen.value = false
}
// Lock page scroll and wire Escape while the drawer is open (client-only).
watch(menuOpen, (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) document.addEventListener('keydown', closeOnEscape)
  else document.removeEventListener('keydown', closeOnEscape)
})
onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.body.style.overflow = ''
  document.removeEventListener('keydown', closeOnEscape)
})
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-am-line bg-[oklch(0.16_0.025_285/0.92)] backdrop-blur-[10px]">
    <div class="mx-auto flex max-w-[1180px] items-center gap-4 px-6 py-4 font-grotesk max-[640px]:gap-2.5 max-[640px]:px-4">
      <NuxtLink to="/" class="flex-none text-[19px] font-bold tracking-[-0.5px] text-am-text">
        ANI<span class="text-am-cyan [text-shadow:0_0_14px_oklch(0.86_0.16_200/0.7)]">METER</span>
      </NuxtLink>

      <nav class="ml-2.5 flex gap-4 text-[13px] text-am-text2 max-[820px]:hidden">
        <NuxtLink
          v-for="item in items"
          :key="item.key"
          :to="item.to"
          class="inline-flex items-center gap-1.5 transition-colors hover:text-am-text"
          :class="{ 'text-am-cyan': activeKey === item.key }"
        ><Icon :name="item.icon" class="text-[15px]" />{{ item.label }}</NuxtLink>
      </nav>

      <SearchBar class="ml-auto w-[230px] min-w-0 max-[820px]:ml-0 max-[820px]:w-auto max-[820px]:flex-1" />

      <button
        type="button"
        class="hidden h-11 w-11 flex-none items-center justify-center rounded-lg border border-am-line2 text-am-text2 transition-colors hover:text-am-text max-[820px]:inline-flex"
        :aria-expanded="menuOpen"
        aria-label="Toggle navigation menu"
        @click="menuOpen = !menuOpen"
      >
        <Icon :name="menuOpen ? 'lucide:x' : 'lucide:menu'" class="text-[18px]" />
      </button>

      <div class="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-avatar-grad text-am-ink">
        <Icon name="lucide:user" class="text-[18px]" />
      </div>
    </div>

    <!-- Mobile nav drawer (hamburger) — off-canvas, overlays the whole page. -->
    <Teleport to="body">
      <Transition name="amFade">
        <div
          v-if="menuOpen"
          class="fixed inset-0 z-[60] bg-[oklch(0.1_0.02_285/0.6)] backdrop-blur-sm"
          @click="menuOpen = false"
        />
      </Transition>
      <Transition name="amDrawer">
        <aside
          v-if="menuOpen"
          class="fixed right-0 top-0 z-[70] flex h-full w-[min(82vw,300px)] flex-col border-l border-am-line bg-am-surface font-grotesk shadow-[-16px_0_50px_-12px_oklch(0.02_0.02_285/0.7)]"
        >
          <div class="flex items-center justify-between border-b border-am-line px-4 py-4">
            <span class="text-[17px] font-bold tracking-[-0.5px] text-am-text">ANI<span class="text-am-cyan">METER</span></span>
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-lg border border-am-line2 text-am-text2 transition-colors hover:text-am-text"
              aria-label="Close navigation menu"
              @click="menuOpen = false"
            ><Icon name="lucide:x" class="text-[18px]" /></button>
          </div>
          <nav class="flex flex-col gap-1.5 p-4 text-[13.5px] text-am-text2">
            <NuxtLink
              v-for="item in items"
              :key="item.key"
              :to="item.to"
              class="flex items-center gap-2.5 rounded-xl bg-am-row px-4 py-3 transition-colors hover:bg-am-row2 hover:text-am-text"
              :class="{ 'text-am-cyan': activeKey === item.key }"
              @click="menuOpen = false"
            ><Icon :name="item.icon" class="text-[15px]" />{{ item.label }}</NuxtLink>
          </nav>
        </aside>
      </Transition>
    </Teleport>
  </header>
</template>

<style scoped>
.amFade-enter-active,
.amFade-leave-active {
  transition: opacity 0.25s ease;
}
.amFade-enter-from,
.amFade-leave-to {
  opacity: 0;
}
.amDrawer-enter-active,
.amDrawer-leave-active {
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.amDrawer-enter-from,
.amDrawer-leave-to {
  transform: translateX(100%);
}
</style>
