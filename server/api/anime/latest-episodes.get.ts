import { getLatestEpisodes } from '#server/anime/repository'

export default defineEventHandler(async () => await getLatestEpisodes())
