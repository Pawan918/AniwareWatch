import { getAnimeDetail } from '#server/anime/repository'

// Full detail for a single AniList anime id. Caching is handled inside
// getAnimeDetail (successful AniList responses only).
export default defineEventHandler(async (event) => {
  const id = getValidAnimeId(event)
  const result = await getAnimeDetail(id)
  if (!result.detail) {
    throw createError({ statusCode: 404, statusMessage: 'Anime not found' })
  }
  return result
})
