import { getUpcomingAnime } from '#server/anime/repository'

// Anime not yet released, ranked by popularity. ?page defaults to 1.
export default defineEventHandler(async (event) => {
  const page = Math.max(1, Number(getQuery(event).page) || 1)
  return await getUpcomingAnime(page)
})
