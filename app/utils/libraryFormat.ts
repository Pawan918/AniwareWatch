import type { LibraryEntry, LibraryStatus, LibraryTitleSnapshot } from './library'

// Presentation helpers for library rows — pure functions, no store access.
// Chips are HONEST: everything shown derives from the stored snapshot and
// timestamps. No fabricated airing-day predictions (the design mock's
// "EP 10 · Thu" needs live schedule data we don't store).

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export interface LibraryChipView {
  label: string
  tone: 'ready' | 'neutral'
}

// True when the snapshot says an aired episode is waiting — also the glow-row
// condition. Restricted to currently-airing titles so a half-watched finished
// series doesn't glow forever.
export function hasEpisodeReady(entry: LibraryEntry, snap: LibraryTitleSnapshot): boolean {
  return entry.status === 'watching'
    && snap.statusTone === 'airing'
    && snap.episodesAired != null
    && snap.episodesAired > entry.progress
}

export function libraryChip(entry: LibraryEntry, snap: LibraryTitleSnapshot): LibraryChipView {
  switch (entry.status) {
    case 'watching': {
      if (hasEpisodeReady(entry, snap)) return { label: `EP ${entry.progress + 1} ready`, tone: 'ready' }
      if (snap.episodesAired == null && snap.episodesTotal == null) return { label: 'Episodes TBA', tone: 'neutral' }
      const known = snap.episodesAired ?? snap.episodesTotal
      if (known != null && entry.progress < known) return { label: `EP ${entry.progress + 1} next`, tone: 'neutral' }
      return { label: 'Up to date', tone: 'neutral' }
    }
    case 'completed':
      return { label: `Finished · ${monthYearLabel(entry.finishedAt ?? entry.addedAt)}`, tone: 'neutral' }
    case 'ptw':
      return { label: `Added ${addedLabel(entry.addedAt)}`, tone: 'neutral' }
    case 'dropped':
      return { label: `Dropped · ${monthYearLabel(entry.droppedAt ?? entry.updatedAt)}`, tone: 'neutral' }
  }
}

// Progress cell: label + bar percentage (null pct = indeterminate, bar stays empty).
export function progressView(entry: LibraryEntry, snap: LibraryTitleSnapshot): { label: string; pct: number | null } {
  const total = snap.episodesTotal
  switch (entry.status) {
    case 'completed':
      return { label: total != null ? `${total} / ${total}` : `${entry.progress} EP`, pct: 100 }
    case 'ptw':
      return { label: total != null ? `${total} EP` : 'Episodes TBA', pct: 0 }
    default: {
      const label = total != null ? `EP ${entry.progress} / ${total}` : `EP ${entry.progress}`
      const pct = total ? Math.min(100, Math.round((entry.progress / total) * 100)) : null
      return { label, pct }
    }
  }
}

// Column-3 header + primary action label per status tab.
export const LIBRARY_MODE: Record<LibraryStatus, { col3: string; action: string; actionIcon: string }> = {
  watching: { col3: 'NEXT UP', action: '+1 EP', actionIcon: 'lucide:plus' },
  completed: { col3: 'FINISHED', action: 'Rewatch', actionIcon: 'lucide:rotate-ccw' },
  ptw: { col3: 'ADDED', action: 'Start', actionIcon: 'lucide:play' },
  dropped: { col3: 'DROPPED', action: 'Resume', actionIcon: 'lucide:rotate-ccw' }
}

export function monthYearLabel(ts: number): string {
  const d = new Date(ts)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function addedLabel(ts: number): string {
  const d = new Date(ts)
  const base = `${MONTHS[d.getMonth()]} ${d.getDate()}`
  return d.getFullYear() === new Date().getFullYear() ? base : `${base}, ${d.getFullYear()}`
}

// "just now" / "3h ago" / "2d ago" / "5w ago" — custom-list card meta.
export function relativeUpdatedLabel(ts: number, nowMs = Date.now()): string {
  const mins = Math.max(0, Math.floor((nowMs - ts) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return `${Math.floor(days / 7)}w ago`
}
