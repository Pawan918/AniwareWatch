// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  runtimeConfig: {
    megaplayEmbedUrl: process.env.MEGAPLAY_EMBED_URL || 'https://megaplay.buzz'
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
    families: [
      { name: 'Space Grotesk', provider: 'google' },
      { name: 'Space Mono', provider: 'google', weights: [400, 700] },
      { name: 'Hanken Grotesk', provider: 'google' },
      { name: 'Noto Sans JP', provider: 'google' }
    ]
  }
})
