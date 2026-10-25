<script setup lang="ts">
import type { CustomList, LibraryTitleSnapshot } from '~/utils/library'

// Inline expansion under the custom-lists grid: the selected list's titles with
// a remove control. (Not in the mock — added so list contents are manageable
// from /lists, which "fully functional lists" requires.)
defineProps<{
  list: CustomList
  titles: LibraryTitleSnapshot[]
}>()
const emit = defineEmits<{ removeTitle: [id: number]; close: [] }>()
</script>

<template>
  <div class="mt-3.5 rounded-[14px] border border-am-line bg-am-surface p-3.5">
    <div class="mb-2.5 flex items-center justify-between">
      <div class="text-[13.5px] font-bold">
        {{ list.name }} <span class="font-smono text-[10.5px] font-normal text-am-text3">· {{ titles.length }} {{ titles.length === 1 ? 'title' : 'titles' }}</span>
      </div>
      <button type="button" class="cursor-pointer rounded-md p-1 text-[14px] leading-none text-am-text3 transition-colors hover:text-am-text" aria-label="Close list panel" @click="emit('close')">
        <Icon name="lucide:x" />
      </button>
    </div>

    <BaseEmptyState v-if="!titles.length" icon="lucide:list-plus" class="py-6">
      Empty list — add titles from any anime page's library menu.
    </BaseEmptyState>

    <div v-else class="grid grid-cols-2 gap-2 max-[720px]:grid-cols-1">
      <div v-for="snap in titles" :key="snap.id" class="flex items-center gap-3 rounded-xl bg-am-row p-2 transition-colors hover:bg-am-row2">
        <NuxtLink :to="`/anime/${snap.id}`" class="flex-none">
          <AnimeCover
            :src="snap.cover"
            :alt="snap.title"
            :color="snap.color"
            width="120"
            height="168"
            quality="80"
            densities="1x"
            fallback="icon"
            class="h-[84px] w-[60px] overflow-hidden rounded-xl bg-stripe-cover shadow-inset-cover"
          />
        </NuxtLink>
        <div class="min-w-0 flex-1">
          <NuxtLink :to="`/anime/${snap.id}`" class="block truncate text-[13px] font-bold text-am-text hover:text-am-cyan">{{ snap.title }}</NuxtLink>
          <div class="mt-0.5 flex items-center gap-1.5">
            <span class="h-[6px] w-[6px] flex-none rounded-full" :style="{ background: snap.accent }" />
            <span class="text-[10.5px] text-am-text3">{{ snap.genre }}</span>
          </div>
          <div class="mt-0.5 truncate font-jp text-[10px] text-am-text3">{{ snap.native }}</div>
        </div>
        <button
          type="button"
          class="flex-none cursor-pointer rounded-md p-1.5 text-[13px] leading-none text-am-text3 transition-colors hover:text-am-magenta2"
          :aria-label="`Remove ${snap.title} from ${list.name}`"
          @click="emit('removeTitle', snap.id)"
        >
          <Icon name="lucide:x" />
        </button>
      </div>
    </div>
  </div>
</template>
