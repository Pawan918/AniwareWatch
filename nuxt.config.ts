// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  runtimeConfig: {
    megaplayEmbedUrl: process.env.MEGAPLAY_EMBED_URL || 'https://megaplay.buzz'
  },
  // HTML-level caching: every page is anonymous/global, so serve cached HTML
  // instantly and revalidate in the background (SWR). Page TTLs sit at or below
  // the repository's defineCachedFunction TTLs (schedule 10m, lists 30m, detail
  // 1h), so a revalidated page never shows data older than the API layer serves.
  // /watch/** is deliberately uncached: it varies on ?episode&language, and the
  // slug×episode×language cardinality would bloat the cache for no hit rate.
  // The /api rules keep max-age=0 on purpose: the section Refresh buttons
  // re-$fetch the same URL, and a browser-cached response would silently
  // neutralize them — s-maxage/SWR make responses CDN-ready without touching
  // browser semantics. No Nitro route `cache` on /api/** either: it would
  // double-cache what defineCachedFunction already memoizes.
  // Production-only ($production): in dev, SWR served up-to-10-min-stale HTML
  // after every edit, so the fresh client bundle hydrated old server DOM —
  // hydration mismatches that mangled the page until .nuxt/cache was wiped.
  $production: {
    routeRules: {
      '/': { swr: 600 },
      '/schedule': { swr: 600 },
      '/compare': { swr: 1800 },
      '/anime/**': { swr: 3600 },
      '/api/anime/schedule': { headers: { 'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' } },
      '/api/anime/latest-episodes': { headers: { 'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' } },
      '/api/anime/**': { headers: { 'cache-control': 'public, max-age=0, s-maxage=1800, stale-while-revalidate=3600' } }
    }
  },
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxt/image',
    '@nuxt/icon',
    '@pinia/nuxt',
    '@nuxt/fonts'
  ],
  // Components live in feature folders (common/, anime-list/, anime-detail/) but keep flat
  // auto-import names (<RatingBar>, <AnimeCard>, …) — filenames are unique so no collisions.
  components: [{ path: '~/components', pathPrefix: false }],
  // Deep-scan composables so feature-folder composables (e.g. composables/anime-detail/)
  // still auto-import — Nuxt only scans the top level by default.
  imports: { dirs: ['composables/**'] },
  // Lucide icons via @nuxt/icon, bundled locally (@iconify-json/lucide) so they inline as
  // SVG in the SSR HTML — no runtime Iconify API calls, no post-hydration pop.
  icon: {
    mode: 'svg',
    size: '1em',
    class: 'inline-block align-[-0.125em]',
    serverBundle: 'local',
    clientBundle: { scan: true }
  },
  css: ['~/assets/css/main.css'],
  image: {
    domains: ['s4.anilist.co'],
    alias: { anilist: 'https://s4.anilist.co' }
  },
  fonts: {
    // Weights pinned to what the app actually uses (400 body, 600 font-semibold,
    // 700 font-bold) so the default weight range isn't downloaded.
    families: [
      { name: 'Space Grotesk', provider: 'google', weights: [400, 600, 700] },
      { name: 'Space Mono', provider: 'google', weights: [400, 700] },
      { name: 'Hanken Grotesk', provider: 'google', weights: [400, 600, 700] },
      { name: 'Noto Sans JP', provider: 'google', weights: [400, 700] }
    ]
  }
})
