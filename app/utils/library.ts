import type { AnimeCard, AnimeDetail } from '#shared/anime'

// Client-side "My Library" schema, persisted to localStorage (no accounts exist).
// Title metadata is denormalized into `titles` snapshots so /lists renders without
// refetching AniList; a snapshot is shared by the status entry AND any custom
// lists referencing the id, and is garbage-collected when nothing references it.

export type LibraryStatus = 'watching' | 'completed' | 'ptw' | 'dropped'

export interface LibraryTitleSnapshot {
  id: number
  title: string
  native: string
  genre: string
  accent: string
  cover: string | null
  color: string | null
  metarank: number | null
  episodesTotal: number | null
  episodesAired: number | null // as of syncedAt; refreshed on detail-page visits
  statusTone: AnimeCard['statusTone']
  syncedAt: number
}

export interface LibraryEntry {
  id: number
  status: LibraryStatus
  progress: number // episodes watched
  myScore: number | null // 0-10, one decimal; null renders as "—"
  addedAt: number
  updatedAt: number // drives the "Last updated" sort
  finishedAt: number | null
  droppedAt: number | null
}

export interface CustomList {
  id: string
  name: string
  titleIds: number[]
  createdAt: number
  updatedAt: number
}

export interface LibraryData {
  titles: Record<number, LibraryTitleSnapshot>
  entries: Record<number, LibraryEntry>
  lists: CustomList[]
}

export const LIBRARY_STATUSES: { key: LibraryStatus; label: string }[] = [
  { key: 'watching', label: 'Watching' },
  { key: 'completed', label: 'Completed' },
  { key: 'ptw', label: 'Plan to Watch' },
  { key: 'dropped', label: 'Dropped' }
]

export function emptyLibrary(): LibraryData {
  return { titles: {}, entries: {}, lists: [] }
}

// AnimeCard and AnimeDetail now expose identical field names for everything the
// snapshot needs. `?? null` guards stale CDN-cached JSON predating the DTO fields.
export function toLibrarySnapshot(a: AnimeCard | AnimeDetail): LibraryTitleSnapshot {
  return {
    id: a.id,
    title: a.title,
    native: a.native,
    genre: a.genre,
    accent: a.accent,
    cover: a.cover ?? null,
    color: a.color ?? null,
    metarank: a.metarank ?? null,
    episodesTotal: a.episodesTotal ?? null,
    episodesAired: a.episodesAired ?? null,
    statusTone: a.statusTone ?? 'unknown',
    syncedAt: Date.now()
  }
}

// Drop the snapshot when neither an entry nor any custom list references it.
export function gcTitle(data: LibraryData, id: number): void {
  if (data.entries[id]) return
  if (data.lists.some(list => list.titleIds.includes(id))) return
  delete data.titles[id]
}

export function newListId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `list-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}
