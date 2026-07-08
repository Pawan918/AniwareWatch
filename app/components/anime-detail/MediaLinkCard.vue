<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

// Shared media card for the detail page's Sources & Seasons grids: 88x132 cover,
// title + optional native line, metarank badge, chip row and an accent meta line.
// Internal entries pass `to` (NuxtLink); external ones rely on `href` (new tab,
// still an <a> when the upstream URL is missing — matching the original markup).
// Seasons' index badge slots in via #cover-extra.
defineProps<{
  to?: RouteLocationRaw
  href?: string | null
  title: string
  native?: string | null
  cover?: string | null
  color?: string | null
  metarank?: number | null
  chips: string[]
  metaIcon: string
  metaText?: string | null
}>()
</script>

<template>
  <BaseCard
    as="a"
    :to="to"
    :href="to ? undefined : (href || undefined)"
    :target="to ? undefined : '_blank'"
    :rel="to ? undefined : 'noreferrer'"
    hover
    class="group flex min-h-[132px] overflow-hidden"
  >
    <AnimeCover
      :src="cover"
      :alt="title"
      :color="color"
      width="176"
      height="264"
      fallback="text"
      class="h-[132px] w-[88px] flex-none bg-stripe-cover"
    >
      <slot name="cover-extra" />
    </AnimeCover>

    <div class="min-w-0 flex-1 px-3 py-2.5">
      <div class="flex items-start justify-between gap-2">
        <h3 class="line-clamp-2 text-[14px] font-bold leading-[1.2] text-am-text" :title="title">{{ title }}</h3>
        <CoverBadge v-if="metarank != null" tone="green" size="sm" class="flex-none">{{ metarank }}</CoverBadge>
      </div>
      <div v-if="native" class="mt-1 truncate font-jp text-[10px] text-am-text3" :title="native">{{ native }}</div>

      <div class="mt-2 flex flex-wrap gap-1.5 font-smono text-[10px] leading-none text-am-text3">
        <BaseChip v-for="(chip, i) in chips" :key="i">{{ chip }}</BaseChip>
      </div>

      <div v-if="metaText" class="mt-2 flex items-center gap-1.5 font-smono text-[11px] text-am-cyan">
        <Icon :name="metaIcon" class="text-[12px]" />{{ metaText }}
      </div>
    </div>
  </BaseCard>
</template>
