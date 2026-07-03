<script setup lang="ts">
const route = useRoute()

const items = [
  { label: 'Browse', to: '/', key: 'browse', icon: 'lucide:layout-grid' },
  { label: 'Genres', to: '/', key: 'genres', icon: 'lucide:tags' },
  { label: 'Schedule', to: '/schedule', key: 'schedule', icon: 'lucide:calendar-clock' },
  { label: 'Rankings', to: '/compare', key: 'rankings', icon: 'lucide:list-ordered' },
  { label: 'Lists', to: '/compare', key: 'lists', icon: 'lucide:bookmark' }
]

const activeKey = computed(() => {
  if (route.path.startsWith('/schedule')) return 'schedule'
  if (route.path.startsWith('/compare')) return 'rankings'
  if (route.path === '/') return 'genres'
  return ''
})

// Below 820px the inline nav is hidden; the hamburger opens this panel instead.
const menuOpen = ref(false)
watch(() => route.path, () => { menuOpen.value = false })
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

    <!-- Mobile nav panel (hamburger) -->
    <nav
      v-if="menuOpen"
      class="mx-auto hidden max-w-[1180px] flex-col gap-1.5 px-4 pb-4 font-grotesk text-[13px] text-am-text2 max-[820px]:flex"
    >
      <NuxtLink
        v-for="item in items"
        :key="item.key"
        :to="item.to"
        class="flex items-center gap-2.5 rounded-xl bg-am-row px-4 py-3 transition-colors hover:bg-am-row2 hover:text-am-text"
        :class="{ 'text-am-cyan': activeKey === item.key }"
        @click="menuOpen = false"
      ><Icon :name="item.icon" class="text-[15px]" />{{ item.label }}</NuxtLink>
    </nav>
  </header>
</template>
