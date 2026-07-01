import { getAnimeDetail } from '#server/anime/repository'

// Full detail for a single AniList anime id. Caching is handled inside
// getAnimeDetail (successful AniList responses only).
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isFinite(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid anime id' })
  }
  const result = await getAnimeDetail(id)
  if (!result.detail) {
    throw createError({ statusCode: 404, statusMessage: 'Anime not found' })
  }
  return result
})
