import { getAnimeEpisodes } from '#server/anime/repository'

// One page of MyAnimeList episodes for an AniList id. idMal lookup + Jikan caching
// live in getAnimeEpisodes; this just validates params. ?page defaults to 1.
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isFinite(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid anime id' })
  }
  const page = Math.max(1, Number(getQuery(event).page) || 1)
  return await getAnimeEpisodes(id, page)
})
