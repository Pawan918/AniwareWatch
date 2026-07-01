import { searchAnime } from '#server/anime/repository'

// Free-text anime search for the header dropdown. Caching + the short-query guard
// live inside searchAnime, so a blank/short q returns [] without touching AniList.
export default defineEventHandler(async (event) => {
  const q = String(getQuery(event).q ?? '')
  return await searchAnime(q)
})
