import type { RouteLocationRaw } from 'vue-router'

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{Mn}/gu, '') // strip combining diacritical marks left by NFKD
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'anime'
}

// Canonical /watch route for a specific episode. Only the slug's numeric prefix is
// read by the watch API (see server/watch/megaplay.ts animeIdFromSlug); the title
// tail is cosmetic/SEO. Pair the anime id with the episode number.
export function watchRoute(animeId: number, title: string, episode: number): RouteLocationRaw {
  return { path: `/watch/${animeId}-${slugify(title)}`, query: { episode } }
}
