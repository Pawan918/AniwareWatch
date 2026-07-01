import { getAnimeEpisodeDetail } from '#server/anime/repository'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const episode = Math.floor(Number(getRouterParam(event, 'episode')))

  if (!Number.isSafeInteger(id) || id < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid anime id' })
  }
  if (!Number.isSafeInteger(episode) || episode < 1 || episode > 5000) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid episode number' })
  }

  return await getAnimeEpisodeDetail(id, episode)
})
