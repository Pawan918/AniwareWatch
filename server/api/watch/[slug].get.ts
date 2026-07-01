import { getAnimeWatch } from '#server/watch/megaplay'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid watch slug' })
  }

  const query = getQuery(event)
  const episode = Math.min(5000, Math.max(1, Math.floor(Number(query.episode) || 1)))
  return await getAnimeWatch(slug, episode, query.language)
})
