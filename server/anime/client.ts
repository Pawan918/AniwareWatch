import type { AniMedia, AniPageInfo } from './types'

const ANILIST = 'https://graphql.anilist.co'
const TIMEOUT_MS = 8000

const CARD_FIELDS = `
  id idMal type siteUrl title { romaji english native }
  averageScore meanScore favourites episodes seasonYear season format status
  startDate { year month day }
  nextAiringEpisode { episode airingAt }
  genres studios(isMain: true) { nodes { name } }
  coverImage { extraLarge large color }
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

const DETAIL_QUERY = `query ($id: Int) {
  Media(id: $id, type: ANIME) {
    ${CARD_FIELDS}
    bannerImage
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
