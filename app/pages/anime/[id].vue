<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAnimeDetailStore } from '~/stores/anime/detail'
import { DETAIL_SECTIONS } from '~/config/detailSections'

const route = useRoute()
const animeDetail = useAnimeDetailStore()
const id = computed(() => Number(route.params.id))

function animeNotFound(statusCode = 404) {
  return createError({ statusCode, statusMessage: 'Anime not found', fatal: true })
}

if (!Number.isFinite(id.value)) {
  throw animeNotFound(400)
}

try {
  await animeDetail.fetchDetail(id.value)
} catch (error: any) {
  throw animeNotFound(error?.statusCode || error?.status || 404)
}

if (!animeDetail.detail) {
  throw animeNotFound()
}

const { detail, isFallback } = storeToRefs(animeDetail)
const presentation = useAnimeDetailPresentation(detail)

// Build the visible sections (order, visibility and props) from the declarative registry.
const sections = computed(() => {
  const d = detail.value
  if (!d) return []
  return DETAIL_SECTIONS
    .filter(section => !section.visible || section.visible(d))
    .map(section => ({ key: section.name, is: section.component, navLabel: section.navLabel, props: section.props(d, presentation) }))
})

// Hero renders first (clips its own top corners); the rest sit below the sticky nav.
const heroSection = computed(() => sections.value[0])
const bodySections = computed(() => sections.value.slice(1))
const navItems = computed(() =>
  sections.value.filter(s => s.navLabel).map(s => ({ key: s.key, label: s.navLabel as string }))
)

watch(id, async (nextId) => {
  if (!Number.isFinite(nextId)) {
    showError(animeNotFound(400))
    return
  }

  try {
    await animeDetail.fetchDetail(nextId)
  } catch (error: any) {
    showError(animeNotFound(error?.statusCode || error?.status || 404))
  }
})

useHead(() => ({ title: detail.value ? `${detail.value.title} — Animeter` : 'Animeter' }))
</script>

<template>
  <div
    v-if="detail"
    class="rounded-card bg-am-bg font-grotesk text-[oklch(0.95_0.01_285)] shadow-card"
  >
    <FallbackNotice v-if="isFallback" class="overflow-hidden rounded-t-card" />
    <component
      v-if="heroSection"
      :is="heroSection.is"
      :id="heroSection.key"
      v-bind="heroSection.props"
      :class="isFallback ? '' : 'block overflow-hidden rounded-t-card'"
    />

    <DetailNav v-if="navItems.length" :items="navItems" />

    <!-- Anchor id lives on a wrapper div, not the component: some sections (Episodes)
         declare their own `id` prop, which would otherwise swallow the anchor. -->
    <div v-for="section in bodySections" :key="section.key" :id="section.key" class="scroll-mt-[125px]">
      <component :is="section.is" v-bind="section.props" />
    </div>
  </div>
</template>
