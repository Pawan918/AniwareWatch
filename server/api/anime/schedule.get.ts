import { getWeeklySchedule } from '#server/anime/repository'

export default defineEventHandler(async () => await getWeeklySchedule())
