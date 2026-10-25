// AniList/Jikan payloads → shared DTOs, split by what they map:
//   common.ts   pure formatting/derivation helpers
//   card.ts     list cards + compare rows
//   detail.ts   the full AnimeDetail
//   episode.ts  Jikan episode list/detail/discussion
//   schedule.ts airing-schedule entries (weekly schedule + latest episodes)
export { mapCard, mapCompare } from './card'
export { mapDetail } from './detail'
export { mapEpisode, mapEpisodeDetail, mapSyntheticEpisodes, matchingDiscussion, SYNTHETIC_PAGE_SIZE, syntheticEpisodeCount } from './episode'
export { mapAiringSchedule } from './schedule'
