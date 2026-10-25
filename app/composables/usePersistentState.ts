import { readonly, ref, watch } from 'vue'
import type { Ref } from 'vue'

// Reactive state persisted to one localStorage key, wrapped in a versioned
// envelope `{ v, data }`. Handles what a bare JSON.parse doesn't: corrupt
// payloads (stashed to `<key>.bak`, then reset), data written by a NEWER app
// version (kept untouched — we go read-only rather than clobber it), quota
// failures (state keeps working in memory), and cross-tab sync via the
// `storage` event. Read happens synchronously in setup so client-only pages
// render real data on their first client render — no onMounted flicker.
export interface PersistentStateOptions<T> {
  version: number
  // Upgrade older envelopes; return null (or throw) to discard and reset.
  migrate?: (raw: unknown, fromVersion: number) => T | null
}

export function usePersistentState<T>(
  key: string,
  empty: () => T,
  options: PersistentStateOptions<T>
) {
  const state = ref(empty()) as Ref<T>
  const ready = ref(false)
  const persistError = ref<string | null>(null)
  const readOnly = ref(false)

  // Server render: hand back the empty shape; consumers gate on `ready`.
  if (import.meta.server) {
    return { state, ready: readonly(ready), persistError: readonly(persistError), readOnly: readonly(readOnly) }
  }

  // The exact string we last wrote — lets the storage listener ignore echoes
  // and the watcher skip redundant writes.
  let lastWritten: string | null = null

  function parseEnvelope(raw: string): T | null {
    const envelope = JSON.parse(raw)
    if (!envelope || typeof envelope.v !== 'number') throw new Error('malformed envelope')
    if (envelope.v > options.version) {
      readOnly.value = true
      persistError.value = 'Your library was saved by a newer version of Animeter — changes here won\'t be saved.'
      return null
    }
    if (envelope.v < options.version) {
      return options.migrate ? options.migrate(envelope.data, envelope.v) : null
    }
    return envelope.data as T
  }

  function readFromStorage(): T | null {
    const raw = localStorage.getItem(key)
    if (raw == null) return null
    try {
      return parseEnvelope(raw)
    } catch {
      // Corrupt payload: keep the evidence, start fresh.
      try { localStorage.setItem(`${key}.bak`, raw) } catch { /* best effort */ }
      localStorage.removeItem(key)
      persistError.value = 'Saved library data was unreadable and has been reset.'
      return null
    }
  }

  try {
    const stored = readFromStorage()
    if (stored != null) state.value = stored
  } catch { /* localStorage unavailable (privacy mode) — stay in-memory */ }
  ready.value = true

  watch(state, (value) => {
    if (readOnly.value) return
    try {
      const raw = JSON.stringify({ v: options.version, data: value })
      if (raw === lastWritten) return
      localStorage.setItem(key, raw)
      lastWritten = raw
      // A successful write clears a stale quota complaint.
      if (persistError.value?.includes('storage')) persistError.value = null
    } catch {
      persistError.value = 'Changes couldn\'t be saved — browser storage is full or unavailable.'
    }
  }, { deep: true })

  window.addEventListener('storage', (e) => {
    if (e.key !== key || e.newValue == null || e.newValue === lastWritten) return
    try {
      const incoming = parseEnvelope(e.newValue)
      if (incoming != null) {
        lastWritten = e.newValue
        state.value = incoming
      }
    } catch { /* other tab wrote garbage; keep local state */ }
  })

  return { state, ready: readonly(ready), persistError: readonly(persistError), readOnly: readonly(readOnly) }
}
