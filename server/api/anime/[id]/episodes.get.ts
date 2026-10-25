import { getAnimeEpisodes } from '#server/anime/repository'

// One page of MyAnimeList episodes for an AniList id. idMal lookup + Jikan caching
// live in getAnimeEpisodes; this just validates params. ?page defaults to 1;
// ?page=last returns the newest block.
export default defineEventHandler(async (event) => {
  const id = getValidAnimeId(event)
  const raw = getQuery(event).page
  const page = raw === 'last' ? 'last' : Math.max(1, Number(raw) || 1)
  return await getAnimeEpisodes(id, page)
})
