import { clampEpisodeNumber } from '#shared/anime'
import { getAnimeWatch } from '#server/watch/megaplay'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid watch slug' })
  }

  const query = getQuery(event)
  return await getAnimeWatch(slug, clampEpisodeNumber(query.episode), query.language)
})
