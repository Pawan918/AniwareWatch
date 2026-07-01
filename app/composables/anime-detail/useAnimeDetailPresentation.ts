import { computed, type Ref } from 'vue'
import type { AnimeDetail, Band } from '#shared/anime'
import { bandValue, SCORE_COLORS } from '#shared/anime'

export interface AnimeScoreCard {
  label: string
  val: string
  unit: string
  width: string
  color: string
  icon: string
}

const tagSchemes = [
  { bg: 'oklch(0.86 0.16 200/.16)', fg: 'oklch(0.86 0.16 200)', bd: 'oklch(0.86 0.16 200/.4)' },
  { bg: 'oklch(0.72 0.21 350/.16)', fg: 'oklch(0.78 0.18 350)', bd: 'oklch(0.72 0.21 350/.4)' },
  { bg: 'oklch(0.88 0.19 135/.14)', fg: 'oklch(0.88 0.19 135)', bd: 'oklch(0.88 0.19 135/.4)' }
]

const castHues = [350, 200, 135, 75, 255]

// MetaRank ring colour (85 / 70). The related-anime badge uses a 2-band variant (85 only).
const RING_COLOR_BANDS: Band<string>[] = [
  { min: 85, value: SCORE_COLORS.fans },
  { min: 70, value: SCORE_COLORS.audience }
]
const RELATED_BADGE_BANDS: Band<string>[] = [
  { min: 85, value: SCORE_COLORS.fans }
]

export function useAnimeDetailPresentation(detail: Ref<AnimeDetail | null | undefined>) {
  const ringColor = computed(() =>
    bandValue(detail.value?.metarank ?? 0, RING_COLOR_BANDS, SCORE_COLORS.critics)
  )

  const scoreCards = computed<AnimeScoreCard[]>(() => {
    const d = detail.value
    if (!d) return []
    return [
      { label: 'CRITICS', val: String(d.critics), unit: '%', width: d.crW, color: SCORE_COLORS.critics, icon: 'lucide:pen-tool' },
      { label: 'AUDIENCE', val: d.audienceStr, unit: '/10', width: d.auW, color: SCORE_COLORS.audience, icon: 'lucide:users' },
      { label: 'FAVORITES', val: d.favouritesStr, unit: '', width: d.favW, color: SCORE_COLORS.fans, icon: 'lucide:heart' }
    ]
  })

  function tagStyle(index: number) {
    const scheme = tagSchemes[index % tagSchemes.length]! // modulo always yields a valid index
    return { background: scheme.bg, color: scheme.fg, border: `1px solid ${scheme.bd}` }
  }

  function castAvatar(index: number) {
    const hue = castHues[index % castHues.length]
    return {
      background: `repeating-linear-gradient(135deg,oklch(0.3 0.05 ${hue}) 0 7px,oklch(0.24 0.04 ${hue}) 7px 14px)`,
      boxShadow: `inset 0 0 0 1px oklch(0.6 0.1 ${hue}/.3)`
    }
  }

  function relatedBadge(metarank: number | null) {
    if (metarank == null) return 'oklch(0.6 0.03 285)'
    return bandValue(metarank, RELATED_BADGE_BANDS, SCORE_COLORS.audience)
  }

  return {
    ringColor,
    scoreCards,
    tagStyle,
    castAvatar,
    relatedBadge
  }
}
