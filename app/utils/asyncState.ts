import { getErrorMessage } from '~/utils/errors'

// Declarative async-state runner: the loading/try/catch/finally dance is identical across
// every store action, so each one just declares "run this, and on failure report this
// message". Cache-checks, key-building and input validation stay in the store because they
// genuinely differ per resource.
interface AsyncStateHost {
  loading: boolean
  error: string | null
}

export async function runAsyncState<T>(
  host: AsyncStateHost,
  fallbackMessage: string,
  run: () => Promise<T>
): Promise<T> {
  host.loading = true
  try {
    return await run()
  } catch (error) {
    host.error = getErrorMessage(error, fallbackMessage)
    throw error
  } finally {
    host.loading = false
  }
}
