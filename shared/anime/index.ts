// Public surface of #shared/anime — split by concern:
//   types.ts     DTO shapes returned by the /api/anime endpoints
//   constants.ts palettes, genres and score-threshold bands
//   query.ts     query normalisation shared by client and server
export * from './types'
export * from './constants'
export * from './query'
