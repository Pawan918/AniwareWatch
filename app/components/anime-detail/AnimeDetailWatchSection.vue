<script setup lang="ts">
import type { WatchPlatform } from '#shared/anime'

defineProps<{ streaming: WatchPlatform[] }>()
</script>

<template>
  <DetailSection>
    <SectionHeader icon="lucide:play" title="Where to watch" />
    <div class="grid grid-cols-3 gap-2.5 max-[640px]:grid-cols-2">
      <component
        :is="p.url ? 'a' : 'div'"
        v-for="p in streaming"
        :key="p.name"
        :href="p.url || undefined"
        :target="p.url ? '_blank' : undefined"
        rel="noopener"
        class="flex items-center gap-2.5 rounded-xl border border-[oklch(0.42_0.05_290/0.25)] bg-am-tile px-[11px] py-2"
      >
        <div
          v-if="p.icon"
          class="flex h-[34px] w-[34px] flex-none items-center justify-center overflow-hidden rounded-[9px]"
          :style="{ background: p.color || undefined }"
        >
          <NuxtImg
            :src="p.icon"
            :alt="p.name"
            width="40"
            height="40"
            loading="lazy"
            class="h-full w-full scale-110 object-contain"
          />
        </div>
        <div v-else class="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[9px] bg-avatar-grad text-[16px] font-bold text-am-ink">{{ p.mono }}</div>
        <div class="min-w-0">
          <div class="truncate text-[12.5px] font-bold">{{ p.name }}</div>
          <div class="mt-0.5 flex items-center gap-1 font-smono text-[10px] text-am-text3"><Icon v-if="p.url" name="lucide:external-link" />Official stream</div>
        </div>
      </component>
    </div>
  </DetailSection>
</template>
