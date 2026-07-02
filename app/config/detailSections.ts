import type { Component } from 'vue'
import type { AnimeDetail } from '#shared/anime'
// Type-only: the presentation helpers passed into each section's prop mapper. Auto-import
// doesn't cover type refs in a plain .ts module, so import it explicitly.
import type { useAnimeDetailPresentation } from '~/composables/anime-detail/useAnimeDetailPresentation'
import AnimeDetailHero from '~/components/anime-detail/AnimeDetailHero.vue'
import AnimeDetailScoreStrip from '~/components/anime-detail/AnimeDetailScoreStrip.vue'
import AnimeDetailWatchSection from '~/components/anime-detail/AnimeDetailWatchSection.vue'
import AnimeDetailDistributionSection from '~/components/anime-detail/AnimeDetailDistributionSection.vue'
import AnimeDetailSynopsisSection from '~/components/anime-detail/AnimeDetailSynopsisSection.vue'
import AnimeDetailSourcesSection from '~/components/anime-detail/AnimeDetailSourcesSection.vue'
import AnimeDetailCastSection from '~/components/anime-detail/AnimeDetailCastSection.vue'
import AnimeDetailEpisodesSection from '~/components/anime-detail/AnimeDetailEpisodesSection.vue'
import AnimeDetailSeasonsSection from '~/components/anime-detail/AnimeDetailSeasonsSection.vue'
import AnimeDetailRelatedSection from '~/components/anime-detail/AnimeDetailRelatedSection.vue'

type Presentation = ReturnType<typeof useAnimeDetailPresentation>

// The detail page is declared as data: the order, the visibility rule, and the props each
// section needs. Rendering it is a single <component :is> loop — adding/reordering/hiding a
// section means editing this list, not the page template.
export interface DetailSection {
  name: string
  component: Component
  // Label shown in the sticky in-page nav (AnimeDetailNav). Sections without one are still
  // rendered but aren't given a jump link (e.g. hero, and the sub-sections folded under
  // "Overview"). The nav is built from the *visible* sections that have a navLabel.
  navLabel?: string
  visible?: (detail: AnimeDetail) => boolean
  props: (detail: AnimeDetail, presentation: Presentation) => Record<string, unknown>
}

// Order is information architecture: ratings cluster (score + distribution) and synopsis
// up top, then the content people scroll for — Characters, Episodes — followed by Seasons,
// the lower-value Source & Credits, and finally recommendations.
export const DETAIL_SECTIONS: DetailSection[] = [
  { name: 'hero', component: AnimeDetailHero, props: (d, p) => ({ detail: d, tagStyle: p.tagStyle }) },
  { name: 'score', component: AnimeDetailScoreStrip, navLabel: 'Overview', props: (d, p) => ({ detail: d, ringColor: p.ringColor.value, scoreCards: p.scoreCards.value }) },
  { name: 'distribution', component: AnimeDetailDistributionSection, visible: d => d.scoreDist.length > 0, props: d => ({ buckets: d.scoreDist, mean: d.scoreMean }) },
  { name: 'synopsis', component: AnimeDetailSynopsisSection, props: d => ({ detail: d }) },
  { name: 'watch', component: AnimeDetailWatchSection, navLabel: 'Watch', visible: d => d.streaming.length > 0, props: d => ({ streaming: d.streaming }) },
  { name: 'cast', component: AnimeDetailCastSection, navLabel: 'Characters', visible: d => d.cast.length > 0, props: (d, p) => ({ cast: d.cast, castAvatar: p.castAvatar }) },
  // Episodes self-fetch from Jikan (keyed by AniList id); gate on a MAL mapping existing.
  { name: 'episodes', component: AnimeDetailEpisodesSection, navLabel: 'Episodes', visible: d => d.idMal != null, props: d => ({ id: d.id, title: d.title }) },
  { name: 'seasons', component: AnimeDetailSeasonsSection, navLabel: 'Seasons', visible: d => d.seasons.length > 0, props: d => ({ seasons: d.seasons }) },
  { name: 'sources', component: AnimeDetailSourcesSection, navLabel: 'Source', visible: d => d.sourceLinks.length > 0 || d.staff.length > 0 || !!d.siteUrl || !!d.malUrl, props: d => ({ sourceLinks: d.sourceLinks, staff: d.staff, siteUrl: d.siteUrl, malUrl: d.malUrl }) },
  { name: 'related', component: AnimeDetailRelatedSection, navLabel: 'Related', visible: d => d.related.length > 0, props: (d, p) => ({ related: d.related, relatedLabel: d.relatedLabel, relatedBadge: p.relatedBadge }) }
]
