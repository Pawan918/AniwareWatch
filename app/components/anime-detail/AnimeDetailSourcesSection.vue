<script setup lang="ts">
import type { SourceLink, StaffCredit } from '#shared/anime'

defineProps<{
  sourceLinks: SourceLink[]
  staff: StaffCredit[]
  siteUrl: string | null
  malUrl: string | null
}>()

// "380 chapters · 42 volumes" from the raw counts; empty (line hidden) when the
// source has neither — the chips row already carries format/status for those.
function pluralize(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

function sourceCounts(source: SourceLink): string {
  return [
    source.chapters != null ? pluralize(source.chapters, 'chapter') : null,
    source.volumes != null ? pluralize(source.volumes, 'volume') : null
  ].filter(Boolean).join(' · ')
}
</script>

<template>
  <AnimeDetailSection>
    <BaseSectionHeader icon="lucide:book-marked" title="Source & Credits">
      <template #meta>
        <span class="inline-flex items-center gap-3">
          <a
            v-if="siteUrl"
            :href="siteUrl"
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center gap-1 text-am-cyan transition-colors hover:text-am-text"
          >
            AniList <Icon name="lucide:external-link" class="text-[10px]" />
          </a>
          <a
            v-if="malUrl"
            :href="malUrl"
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center gap-1 text-am-cyan transition-colors hover:text-am-text"
          >
            MyAnimeList <Icon name="lucide:external-link" class="text-[10px]" />
          </a>
        </span>
      </template>
    </BaseSectionHeader>

    <div v-if="sourceLinks.length" class="grid grid-cols-2 gap-3 max-[760px]:grid-cols-1">
      <MediaLinkCard
        v-for="source in sourceLinks"
        :key="`${source.type}-${source.id}-${source.title}`"
        :href="source.url"
        :title="source.title"
        :cover="source.cover"
        :color="source.color"
        :metarank="source.metarank"
        :chips="[source.relation, source.format ?? source.type, source.statusLabel]"
        meta-icon="lucide:book-open"
        :meta-text="sourceCounts(source)"
      />
    </div>

    <div v-if="staff.length" :class="sourceLinks.length ? 'mt-5' : ''">
      <div class="mb-3 font-smono text-[10px] font-bold uppercase tracking-widest text-am-text3">Creators</div>
      <div class="grid grid-cols-2 gap-2 max-[620px]:grid-cols-1">
        <a
          v-for="credit in staff"
          :key="`${credit.name}-${credit.role}`"
          :href="credit.url || undefined"
          target="_blank"
          rel="noreferrer"
          class="flex items-center gap-2.5 rounded-xl bg-am-row px-2.5 py-2 transition-colors hover:bg-am-row2"
        >
          <NuxtImg
            v-if="credit.image"
            :src="credit.image"
            :alt="credit.name"
            width="68"
            height="68"
            loading="lazy"
            fit="cover"
            class="h-[34px] w-[34px] flex-none rounded-full object-cover"
          />
          <div v-else class="h-[34px] w-[34px] flex-none rounded-full bg-am-tile2" />
          <div class="min-w-0 flex-1">
            <div class="truncate text-[12.5px] font-bold text-am-text" :title="credit.native ? `${credit.name} ${credit.native}` : credit.name">
              {{ credit.name }}<span v-if="credit.native" class="ml-1.5 font-jp text-[10px] font-normal text-am-text3">{{ credit.native }}</span>
            </div>
            <div class="truncate font-smono text-[10px] uppercase text-am-text3" :title="credit.role">{{ credit.role }}</div>
          </div>
          <Icon v-if="credit.url" name="lucide:external-link" class="flex-none text-[11px] text-am-text3" />
        </a>
      </div>
    </div>
  </AnimeDetailSection>
</template>
