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
  <div class="flex flex-wrap items-center gap-2 border-b border-am-line py-[15px] font-grotesk">
    <BaseToggleButton
      v-for="genre in genres"
      :key="genre"
      :active="genre === selected"
      shape="pill"
      class="px-[14px] py-[7px] text-[12.5px]"
      @click="emit('select', genre)"
    >{{ genre }}</BaseToggleButton>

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
