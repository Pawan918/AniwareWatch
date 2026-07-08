import { getAnimeList } from '#server/anime/repository'
import { normalizeListQuery } from '#shared/anime'

// Top anime, optionally filtered by genre. Caching is handled inside getAnimeList
// (successful AniList responses only) so chip clicks don't hammer the rate limit,
// while a transient failure never gets cached as fallback.
export default defineEventHandler(async (event) => {
  const { genres, page, dir } = normalizeListQuery(getQuery(event))
  return await getAnimeList(genres, page, dir)
})
