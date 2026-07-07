import type { H3Event } from 'h3'

// Shared id validation for /api/anime/[id]/** routes. Strict on purpose: AniList ids
// are positive integers, so fractional/zero/negative ids are a client error (400)
// rather than an upstream lookup that would surface as a 404/502.
export function getValidAnimeId(event: H3Event): number {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid anime id' })
  }
  return id
}
