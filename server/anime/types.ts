export interface AniPageInfo {
  total: number
  currentPage: number
  lastPage: number
  hasNextPage: boolean
  perPage: number
}

// AniList media shape, limited to the fields this app reads.
export interface AniMedia {
  id: number
  idMal?: number | null
  type?: 'ANIME' | 'MANGA' | string | null
  siteUrl?: string | null
  title?: { romaji?: string; english?: string; native?: string }
  averageScore?: number | null
  meanScore?: number | null
  favourites?: number | null
  episodes?: number | null
  chapters?: number | null
  volumes?: number | null
  seasonYear?: number | null
  season?: string | null
  format?: string | null
  source?: string | null
  genres?: string[]
  studios?: { nodes?: { name: string }[] }
  coverImage?: { extraLarge?: string; large?: string; color?: string | null }
  bannerImage?: string | null
  isAdult?: boolean | null
  description?: string | null
  externalLinks?: { site: string; url: string; type: string; icon?: string | null; color?: string | null }[]
  tags?: { name: string; rank: number; isGeneralSpoiler?: boolean }[]
  stats?: { scoreDistribution?: { score: number; amount: number }[] }
  characters?: {
    edges?: {
      role: string
      voiceActors?: { name: { full: string }; image?: { large?: string | null }; siteUrl?: string | null }[]
      node: {
        id: number
        name: { full: string; native?: string | null }
        image?: { large?: string | null }
        description?: string | null
        siteUrl?: string | null
        gender?: string | null
        age?: string | null
        bloodType?: string | null
        favourites?: number | null
      }
    }[]
  }
  recommendations?: { nodes?: { mediaRecommendation: AniMedia | null }[] }
  status?: string | null
  startDate?: { year?: number | null; month?: number | null; day?: number | null } | null
  endDate?: { year?: number | null; month?: number | null; day?: number | null } | null
  nextAiringEpisode?: { episode?: number | null; airingAt?: number | null } | null
  relations?: { edges?: { relationType: string; node: AniMedia | null }[] }
  staff?: {
    edges?: {
      role: string
      node: {
        name: { full: string; native?: string | null }
        image?: { large?: string | null }
        siteUrl?: string | null
        primaryOccupations?: string[]
      }
    }[]
  }
}

// One AniList Page.airingSchedules node — an episode's scheduled/actual air time.
// timeUntilAiring is deliberately not modeled: it's computed by AniList at query
// time and goes stale once the response is cached, so callers must recompute a
// countdown from airingAt instead.
export interface AniAiringSchedule {
  id: number
  mediaId: number
  episode: number
  airingAt: number // unix seconds, UTC
  media: AniMedia | null
}
