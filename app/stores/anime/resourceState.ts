import { reactive, ref, toRefs, type Ref } from 'vue'
import { runAsyncState } from '~/utils/asyncState'

// Shared single-response resource state for the setup-style stores: { response,
// loading, error } plus a guarded load(). Each store spreads this and adds its own
// named getters/actions on top, so store ids and public APIs stay exactly as
// before. detail.ts and list.ts keep their options-style keyed caches — they
// genuinely differ per resource.
export function useResourceState<TResponse>(fallbackMessage: string) {
  const response = ref(null) as Ref<TResponse | null>
  const host = reactive({ loading: false, error: null as string | null })

  // Returns the cached response unless `force` (or a stale cache, via `isFresh`)
  // asks for a refetch — the guard every store used to inline.
  async function load(
    fetcher: () => Promise<TResponse>,
    options: { force?: boolean; isFresh?: (cached: TResponse) => boolean } = {}
  ): Promise<TResponse> {
    host.error = null
    const cached = response.value
    if (!options.force && cached && (options.isFresh?.(cached) ?? true)) return cached

    return runAsyncState(host, fallbackMessage, async () => {
      const result = await fetcher()
      response.value = result
      return result
    })
  }

  return { response, ...toRefs(host), load }
}
