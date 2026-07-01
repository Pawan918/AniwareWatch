<script setup lang="ts">
const route = useRoute()

const items = [
  { label: 'Browse', to: '/', key: 'browse', icon: 'lucide:layout-grid' },
  { label: 'Genres', to: '/', key: 'genres', icon: 'lucide:tags' },
  { label: 'Rankings', to: '/compare', key: 'rankings', icon: 'lucide:list-ordered' },
  { label: 'Lists', to: '/compare', key: 'lists', icon: 'lucide:bookmark' }
]

const activeKey = computed(() => {
  if (route.path.startsWith('/compare')) return 'rankings'
  if (route.path === '/') return 'genres'
  return ''
})
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-[oklch(0.42_0.05_285/0.25)] bg-[oklch(0.16_0.025_285/0.92)] backdrop-blur-[10px]">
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

      <div class="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-avatar-grad text-am-ink">
        <Icon name="lucide:user" class="text-[18px]" />
      </div>
    </div>
  </header>
</template>
