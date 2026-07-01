import { getCompare } from '#server/anime/repository'

// Top 8 anime mapped to comparison rows (verdict from averageScore vs meanScore).
// Caching is handled inside getCompare (successful AniList responses only).
export default defineEventHandler(async () => await getCompare())
