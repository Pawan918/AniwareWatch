<script setup lang="ts">
defineProps<{
  genres: string[]
  selected: string
  sortDir: 'desc' | 'asc'
}>()

const emit = defineEmits<{
  (e: 'select', genre: string): void
  (e: 'toggleSort'): void
}>()
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 border-b border-[oklch(0.42_0.05_285/0.2)] py-[15px] font-grotesk">
    <span
      v-for="genre in genres"
      :key="genre"
      class="cursor-pointer rounded-full border px-[14px] py-[7px] text-[12.5px] transition-colors"
      :class="genre === selected
        ? 'border-transparent bg-am-cyan font-bold text-am-ink shadow-glow-cyan'
        : 'border-[oklch(0.45_0.05_285/0.4)] text-am-text2 hover:text-am-text'"
      role="button"
      tabindex="0"
      @click="emit('select', genre)"
      @keydown.enter="emit('select', genre)"
    >{{ genre }}</span>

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
