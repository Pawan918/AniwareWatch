import type { AniAiringSchedule, AniMedia, AniPageInfo } from './types'

const ANILIST = 'https://graphql.anilist.co'
const TIMEOUT_MS = 8000

const CARD_FIELDS = `
  id idMal type siteUrl title { romaji english native }
  averageScore meanScore favourites episodes seasonYear season format status
  startDate { year month day }
  nextAiringEpisode { episode airingAt }
  genres studios(isMain: true) { nodes { name } }
  coverImage { extraLarge large color }
  bannerImage
  description(asHtml: false)
  externalLinks { site url type icon color }
`

const LIST_QUERY = `query ($genre: String, $page: Int, $perPage: Int, $sort: [MediaSort]) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { total currentPage lastPage hasNextPage perPage }
    media(type: ANIME, format: TV, sort: $sort, genre: $genre, isAdult: false, averageScore_greater: 1) {
      ${CARD_FIELDS}
    }
  }
}`

// Free-text search. SEARCH_MATCH surfaces the closest title matches first; reuses
// CARD_FIELDS so results map through the same mapCard() as the browse grid.
const SEARCH_QUERY = `query ($search: String, $perPage: Int) {
  Page(page: 1, perPage: $perPage) {
    media(type: ANIME, search: $search, sort: [SEARCH_MATCH], isAdult: false) {
      ${CARD_FIELDS}
    }
  }
}`

// Trimmed fields for schedule/latest-episode lists: these fetch hundreds of entries
// per request, so we skip CARD_FIELDS' synopsis/externalLinks/staff payload.
const SCHEDULE_MEDIA_FIELDS = `
  id title { romaji english native } coverImage { extraLarge large color }
  genres status isAdult
`

// Page.airingSchedules — one query, two variable windows (see repository.ts):
// a past window feeds "Latest Episodes", a future window feeds "This Week".
// No isAdult filter arg exists at this level, so adult media is dropped in the mapper.
const AIRING_SCHEDULE_QUERY = `query ($airingAtGreater: Int, $airingAtLesser: Int, $page: Int, $perPage: Int, $sort: [AiringSort]) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { hasNextPage }
    airingSchedules(airingAt_greater: $airingAtGreater, airingAt_lesser: $airingAtLesser, sort: $sort) {
      id episode airingAt
      media { ${SCHEDULE_MEDIA_FIELDS} }
    }
  }
}`

// Dedicated query for "Upcoming" — NOT a reuse of LIST_QUERY, which hardcodes
// format: TV and averageScore_greater: 1. NOT_YET_RELEASED media has a null
// averageScore, so LIST_QUERY would silently return an empty list here.
const UPCOMING_QUERY = `query ($page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { total currentPage lastPage hasNextPage perPage }
    media(type: ANIME, format_in: [TV, MOVIE, ONA], status: NOT_YET_RELEASED, sort: POPULARITY_DESC, isAdult: false) {
      ${CARD_FIELDS}
    }
  }
}`

const DETAIL_QUERY = `query ($id: Int) {
  Media(id: $id, type: ANIME) {
    ${CARD_FIELDS}
    tags { name rank isGeneralSpoiler }
    stats { scoreDistribution { score amount } }
    characters(sort: [ROLE, RELEVANCE], perPage: 25) {
      edges {
        role
        voiceActors(language: JAPANESE, sort: [RELEVANCE]) { name { full } image { large } siteUrl }
        node {
          id
          name { full native }
          image { large }
          description(asHtml: false)
          siteUrl
          gender
          age
          bloodType
          favourites
        }
      }
    }
    staff(perPage: 16) {
      edges {
        role
        node {
          name { full native }
          image { large }
          siteUrl
          primaryOccupations
        }
      }
    }
    recommendations(sort: RATING_DESC, perPage: 24) {
      nodes { mediaRecommendation { id title { romaji english } averageScore coverImage { large color } } }
    }
    relations {
      edges {
        relationType
        node {
          id idMal type siteUrl
          title { romaji english native }
          averageScore episodes chapters volumes seasonYear season format status
          startDate { year month day }
          nextAiringEpisode { episode airingAt }
          coverImage { large color }
        }
      }
    }
  }
}`

async function aniList<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await $fetch<{ data: T }>(ANILIST, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: { query, variables },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  return res.data
}

export async function fetchTopMedia(
  genre: string | null,
  perPage: number,
  page = 1,
  sort: string[] = ['SCORE_DESC']
): Promise<{ media: AniMedia[]; pageInfo: AniPageInfo }> {
  const data = await aniList<{ Page: { media: AniMedia[]; pageInfo: AniPageInfo } }>(LIST_QUERY, {
    genre: genre && genre !== 'All' ? genre : null,
    perPage,
    page,
    sort
  })
  return { media: data.Page?.media || [], pageInfo: data.Page?.pageInfo }
}

export async function fetchAnimeMediaDetail(id: number): Promise<AniMedia> {
  const data = await aniList<{ Media: AniMedia }>(DETAIL_QUERY, { id })
  if (!data.Media) throw new Error('not found')
  return data.Media
}

export async function fetchAnimeSearch(search: string, perPage: number): Promise<AniMedia[]> {
  const data = await aniList<{ Page: { media: AniMedia[] } }>(SEARCH_QUERY, { search, perPage })
  return data.Page?.media || []
}

export async function fetchAiringSchedules(
  airingAtGreater: number,
  airingAtLesser: number,
  sort: string[],
  page = 1,
  perPage = 50
): Promise<{ schedules: AniAiringSchedule[]; hasNextPage: boolean }> {
  const data = await aniList<{ Page: { airingSchedules: AniAiringSchedule[]; pageInfo: { hasNextPage: boolean } } }>(
    AIRING_SCHEDULE_QUERY,
    { airingAtGreater, airingAtLesser, page, perPage, sort }
  )
  return { schedules: data.Page?.airingSchedules || [], hasNextPage: !!data.Page?.pageInfo?.hasNextPage }
}

export async function fetchUpcomingMedia(
  perPage: number,
  page = 1
): Promise<{ media: AniMedia[]; pageInfo: AniPageInfo }> {
  const data = await aniList<{ Page: { media: AniMedia[]; pageInfo: AniPageInfo } }>(UPCOMING_QUERY, { perPage, page })
  return { media: data.Page?.media || [], pageInfo: data.Page?.pageInfo }
}
