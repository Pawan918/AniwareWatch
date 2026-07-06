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

// A genuine 404 (unknown id) becomes the branded not-found page; a 502 (AniList
// down) is NOT fatal — we fall through and render an in-page error+refresh so a
// transient outage keeps the header/layout instead of hard-failing the whole route.
try {
  await animeDetail.fetchDetail(id.value)
} catch (error: any) {
  if ((error?.statusCode || error?.status) === 404) throw animeNotFound(404)
}

const { detail, error } = storeToRefs(animeDetail)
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
    // Only a genuine 404 is fatal; a 502 leaves store.error set for the in-page state.
    if ((error?.statusCode || error?.status) === 404) showError(animeNotFound(404))
  }
})

useHead(() => ({ title: detail.value ? `${detail.value.title} — Animeter` : 'Animeter' }))
</script>

<template>
  <div
    v-if="detail"
    class="rounded-card bg-am-bg font-grotesk text-am-text shadow-card"
  >
    <component
      v-if="heroSection"
      :is="heroSection.is"
      :id="heroSection.key"
      v-bind="heroSection.props"
      class="block overflow-hidden rounded-t-card"
    />

    <AnimeDetailNav v-if="navItems.length" :items="navItems" />

    <!-- Anchor id lives on a wrapper div, not the component: some sections (Episodes)
         declare their own `id` prop, which would otherwise swallow the anchor. -->
    <div v-for="section in bodySections" :key="section.key" :id="section.key" class="scroll-mt-[125px]">
      <component :is="section.is" v-bind="section.props" />
    </div>
  </div>

  <!-- Upstream (502) failure: keep the layout, offer a retry. A genuine 404 never
       reaches here — it throws to the branded not-found page in setup. -->
  <div v-else class="rounded-card bg-am-bg font-grotesk text-am-text shadow-card">
    <BaseEmptyState icon="lucide:cloud-off" tone="amber" title="Couldn't load this anime" size="md" class="py-[80px]">
      {{ error || 'This title is temporarily unavailable.' }}
      <template #actions>
        <button
          type="button"
          class="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-am-cyan px-4 py-2 font-smono text-[12px] font-bold text-am-ink shadow-glow-cyan transition-transform hover:-translate-y-0.5"
          @click="() => animeDetail.fetchDetail(id, { force: true }).catch(() => {})"
        >
          <Icon name="lucide:refresh-cw" />Refresh
        </button>
      </template>
    </BaseEmptyState>
  </div>
</template>
