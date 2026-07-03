// Client-side time labels for airing schedules. All derive from the raw airingAt
// unix timestamp against a caller-supplied "now" (see useNow) — never from
// AniList's timeUntilAiring, which goes stale under the server's response cache.

export function padEpisode(n: number): string {
  return String(n).padStart(2, '0')
}

// "in 12m" / "in 2h 05m" / "in 3d 4h" — for episodes that haven't aired yet.
export function countdownLabel(airingAt: number, nowMs: number): string {
  const mins = Math.max(0, Math.floor((airingAt * 1000 - nowMs) / 60_000))
  if (mins < 60) return `in ${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `in ${hours}h ${String(mins % 60).padStart(2, '0')}m`
  return `in ${Math.floor(hours / 24)}d ${hours % 24}h`
}

// "just now" / "3h ago" / "2d ago" — for episodes that already aired.
export function agoLabel(airingAt: number, nowMs: number): string {
  const hours = Math.floor((nowMs - airingAt * 1000) / 3_600_000)
  if (hours < 1) return 'just now'
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

// Countdown-vs-aired badge for a schedule row: an upcoming episode shows a cyan
// countdown, an already-aired one a neutral "aired Xh ago".
export function airingBadge(airingAt: number, nowMs: number): { label: string; tone: 'cyan' | 'neutral' } {
  return airingAt * 1000 > nowMs
    ? { label: countdownLabel(airingAt, nowMs), tone: 'cyan' }
    : { label: `aired ${agoLabel(airingAt, nowMs)}`, tone: 'neutral' }
}

// "7:30 PM" in the viewer's local timezone.
export function airTimeLabel(airingAt: number): string {
  return new Date(airingAt * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

// "Jul 1, 8:30 PM" — date + time for feeds that span multiple days.
export function airDateTimeLabel(airingAt: number): string {
  const d = new Date(airingAt * 1000)
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${date}, ${airTimeLabel(airingAt)}`
}
