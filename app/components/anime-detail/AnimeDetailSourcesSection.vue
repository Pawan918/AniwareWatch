<script setup lang="ts">
import type { SourceLink, StaffCredit } from '#shared/anime'

defineProps<{
  sourceLinks: SourceLink[]
  staff: StaffCredit[]
  siteUrl: string | null
  malUrl: string | null
}>()
</script>

<template>
  <DetailSection>
    <SectionHeader icon="lucide:book-marked" title="Source & Credits" />

    <div class="grid grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] gap-4 max-[860px]:grid-cols-1">
      <div class="min-w-0">
        <div v-if="sourceLinks.length" class="grid grid-cols-2 gap-3 max-[620px]:grid-cols-1">
          <a
            v-for="source in sourceLinks"
            :key="`${source.type}-${source.id}-${source.title}`"
            :href="source.url || undefined"
            target="_blank"
            rel="noreferrer"
            class="group flex min-h-[118px] overflow-hidden rounded-[14px] border border-[oklch(0.42_0.05_285/0.22)] bg-am-tile transition hover:border-am-cyan"
          >
            <div class="relative h-[118px] w-[78px] flex-none bg-stripe-cover" :style="{ background: source.color || undefined }">
              <NuxtImg v-if="source.cover" :src="source.cover" :alt="source.title" width="156" height="234" loading="lazy" fit="cover" class="h-full w-full object-cover" />
              <span v-else class="absolute inset-0 flex items-center justify-center font-smono text-[10px] text-am-text3">No cover</span>
            </div>
            <div class="min-w-0 flex-1 px-3 py-2.5">
              <div class="flex items-start justify-between gap-2">
                <h3 class="line-clamp-2 text-[13.5px] font-bold leading-[1.2] text-am-text">{{ source.title }}</h3>
                <Icon v-if="source.url" name="lucide:external-link" class="mt-0.5 flex-none text-[12px] text-am-text3 group-hover:text-am-cyan" />
              </div>
              <div class="mt-2 flex flex-wrap gap-1.5 font-smono text-[10px] text-am-text3">
                <span class="rounded-full bg-am-tile2 px-2 py-1">{{ source.relation }}</span>
                <span class="rounded-full bg-am-tile2 px-2 py-1">{{ source.type }}</span>
                <span v-if="source.format" class="rounded-full bg-am-tile2 px-2 py-1">{{ source.format }}</span>
                <span class="rounded-full bg-am-tile2 px-2 py-1">{{ source.statusLabel }}</span>
              </div>
              <div v-if="source.meta" class="mt-2 font-smono text-[10.5px] leading-snug text-am-cyan">{{ source.meta }}</div>
            </div>
          </a>
        </div>

        <div class="mt-3 flex flex-wrap gap-2 font-smono text-[10.5px]">
          <a
            v-if="siteUrl"
            :href="siteUrl"
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center gap-1 rounded-full border border-[oklch(0.42_0.05_285/0.3)] px-3 py-1.5 text-am-cyan hover:border-am-cyan hover:text-am-text"
          >
            AniList <Icon name="lucide:external-link" class="text-[10px]" />
          </a>
          <a
            v-if="malUrl"
            :href="malUrl"
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center gap-1 rounded-full border border-[oklch(0.42_0.05_285/0.3)] px-3 py-1.5 text-am-cyan hover:border-am-cyan hover:text-am-text"
          >
            MyAnimeList <Icon name="lucide:external-link" class="text-[10px]" />
          </a>
        </div>
      </div>

      <div v-if="staff.length" class="min-w-0 rounded-[14px] border border-[oklch(0.42_0.05_285/0.22)] bg-am-tile p-3">
        <div class="mb-2 flex items-center gap-2 text-[13px] font-bold text-am-text">
          <Icon name="lucide:pen-tool" class="text-am-magenta" />Creators
        </div>
        <div class="space-y-2">
          <a
            v-for="credit in staff"
            :key="`${credit.name}-${credit.role}`"
            :href="credit.url || undefined"
            target="_blank"
            rel="noreferrer"
            class="flex items-center gap-2 rounded-[10px] px-1.5 py-1 transition hover:bg-am-tile2"
          >
            <NuxtImg
              v-if="credit.image"
              :src="credit.image"
              :alt="credit.name"
              width="34"
              height="34"
              loading="lazy"
              fit="cover"
              class="h-[34px] w-[34px] flex-none rounded-full object-cover"
            />
            <div v-else class="h-[34px] w-[34px] flex-none rounded-full bg-am-tile2" />
            <div class="min-w-0 flex-1">
              <div class="truncate text-[12.5px] font-bold text-am-text">{{ credit.name }}</div>
              <div class="truncate font-smono text-[10px] text-am-text3">{{ credit.role }}</div>
            </div>
            <Icon v-if="credit.url" name="lucide:external-link" class="flex-none text-[11px] text-am-text3" />
          </a>
        </div>
      </div>
    </div>
  </DetailSection>
</template>
