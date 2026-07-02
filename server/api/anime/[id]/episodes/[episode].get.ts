import { WATCH_EPISODE_MAX } from '#shared/anime'
import { getAnimeEpisodeDetail } from '#server/anime/repository'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const episode = Math.floor(Number(getRouterParam(event, 'episode')))

  if (!Number.isSafeInteger(id) || id < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid anime id' })
  }
  if (!Number.isSafeInteger(episode) || episode < 1 || episode > WATCH_EPISODE_MAX) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid episode number' })
  }

  return await getAnimeEpisodeDetail(id, episode)
})
