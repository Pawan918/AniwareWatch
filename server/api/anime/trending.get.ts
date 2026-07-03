import { getTrending } from '#server/anime/repository'

export default defineEventHandler(async () => await getTrending())
