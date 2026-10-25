import { computed } from 'vue'
import { defineStore, skipHydrate } from 'pinia'
import type { CustomList, LibraryData, LibraryEntry, LibraryStatus, LibraryTitleSnapshot } from '~/utils/library'
import { emptyLibrary, gcTitle, newListId } from '~/utils/library'

export interface LibraryRowData {
  entry: LibraryEntry
  snap: LibraryTitleSnapshot
}

// The user's local library (statuses, progress, scores) + custom lists — one
// store over one localStorage key so entry↔list snapshot GC stays atomic and
// cross-tab sync arrives as a single event. Not a useResourceState store:
// nothing here is fetched. skipHydrate keeps Pinia's empty SSR payload from
// clobbering the synchronous client localStorage read.
export const useLibraryStore = defineStore('library', () => {
  const { state, ready, persistError, readOnly } = usePersistentState<LibraryData>(
    'animeter:library',
    emptyLibrary,
    { version: 1 }
  )

  const counts = computed(() => {
    const result: Record<LibraryStatus, number> = { watching: 0, completed: 0, ptw: 0, dropped: 0 }
    for (const entry of Object.values(state.value.entries)) result[entry.status]++
    return result
  })

  const lists = computed(() => state.value.lists)

  function entryOf(id: number): LibraryEntry | undefined {
    return state.value.entries[id]
  }

  function snapshotOf(id: number): LibraryTitleSnapshot | undefined {
    return state.value.titles[id]
  }

  function rowsFor(status: LibraryStatus): LibraryRowData[] {
    return Object.values(state.value.entries)
      .filter(entry => entry.status === status)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .flatMap((entry) => {
        const snap = state.value.titles[entry.id]
        return snap ? [{ entry, snap }] : []
      })
  }

  function listsContaining(id: number): CustomList[] {
    return state.value.lists.filter(list => list.titleIds.includes(id))
  }

  // "avg my score · 8.9" for the completed-tab toolbar meta; null when unscored.
  function avgScoreFor(status: LibraryStatus): string | null {
    const scores = Object.values(state.value.entries)
      .filter(entry => entry.status === status && entry.myScore != null)
      .map(entry => entry.myScore as number)
    if (!scores.length) return null
    return (scores.reduce((sum, s) => sum + s, 0) / scores.length).toFixed(1)
  }

  function episodesReadyCount(): number {
    return rowsFor('watching').filter(({ entry, snap }) => hasEpisodeReady(entry, snap)).length
  }

  function touch(entry: LibraryEntry) {
    entry.updatedAt = Date.now()
  }

  function add(snap: LibraryTitleSnapshot, status: LibraryStatus): void {
    const now = Date.now()
    state.value.titles[snap.id] = snap
    const completed = status === 'completed'
    state.value.entries[snap.id] = {
      id: snap.id,
      status,
      progress: completed ? snap.episodesTotal ?? 0 : 0,
      myScore: null,
      addedAt: now,
      updatedAt: now,
      finishedAt: completed ? now : null,
      droppedAt: null
    }
  }

  function setStatus(id: number, status: LibraryStatus): void {
    const entry = state.value.entries[id]
    if (!entry || entry.status === status) return
    const fromCompleted = entry.status === 'completed'
    entry.status = status
    if (status === 'completed') {
      const total = state.value.titles[id]?.episodesTotal
      if (total != null) entry.progress = total
      entry.finishedAt = Date.now()
    } else if (status === 'dropped') {
      entry.droppedAt = Date.now()
    } else if (status === 'watching' && fromCompleted) {
      entry.progress = 0 // rewatch starts over
    }
    touch(entry)
  }

  function advance(id: number, delta = 1): void {
    const entry = state.value.entries[id]
    if (!entry) return
    const total = state.value.titles[id]?.episodesTotal ?? null
    const next = Math.max(0, entry.progress + delta)
    entry.progress = total != null ? Math.min(total, next) : next
    // Reaching a known total = finished; writes the finishedAt the chip needs.
    if (total != null && entry.progress >= total && entry.status !== 'completed') {
      entry.status = 'completed'
      entry.finishedAt = Date.now()
    }
    touch(entry)
  }

  function setScore(id: number, score: number | null): void {
    const entry = state.value.entries[id]
    if (!entry) return
    entry.myScore = score == null ? null : Math.round(Math.min(10, Math.max(0, score)) * 10) / 10
    touch(entry)
  }

  function remove(id: number): void {
    delete state.value.entries[id]
    gcTitle(state.value, id)
  }

  // Keep episodesAired/statusTone honest: called whenever a tracked title's
  // detail page loads with fresh API data.
  function refreshSnapshot(snap: LibraryTitleSnapshot): void {
    if (state.value.titles[snap.id]) state.value.titles[snap.id] = snap
  }

  function createList(name: string): string | null {
    const trimmed = name.trim()
    if (!trimmed) return null
    const now = Date.now()
    const list: CustomList = { id: newListId(), name: trimmed, titleIds: [], createdAt: now, updatedAt: now }
    state.value.lists.push(list)
    return list.id
  }

  function renameList(listId: string, name: string): void {
    const list = state.value.lists.find(l => l.id === listId)
    const trimmed = name.trim()
    if (!list || !trimmed) return
    list.name = trimmed
    list.updatedAt = Date.now()
  }

  function deleteList(listId: string): void {
    const list = state.value.lists.find(l => l.id === listId)
    if (!list) return
    const ids = [...list.titleIds]
    state.value.lists = state.value.lists.filter(l => l.id !== listId)
    ids.forEach(id => gcTitle(state.value, id))
  }

  function addToList(listId: string, snap: LibraryTitleSnapshot): void {
    const list = state.value.lists.find(l => l.id === listId)
    if (!list || list.titleIds.includes(snap.id)) return
    state.value.titles[snap.id] ||= snap
    list.titleIds.push(snap.id)
    list.updatedAt = Date.now()
  }

  function removeFromList(listId: string, titleId: number): void {
    const list = state.value.lists.find(l => l.id === listId)
    if (!list) return
    list.titleIds = list.titleIds.filter(id => id !== titleId)
    list.updatedAt = Date.now()
    gcTitle(state.value, titleId)
  }

  return {
    state: skipHydrate(state),
    ready, persistError, readOnly,
    counts, lists,
    entryOf, snapshotOf, rowsFor, listsContaining, avgScoreFor, episodesReadyCount,
    add, setStatus, advance, setScore, remove, refreshSnapshot,
    createList, renameList, deleteList, addToList, removeFromList
  }
})
