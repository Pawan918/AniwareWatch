export function getErrorMessage(error: unknown, fallback = 'Something went wrong.') {
  if (error instanceof Error && error.message) return error.message
  if (error && typeof error === 'object') {
    const maybeStatusMessage = 'statusMessage' in error ? error.statusMessage : undefined
    const maybeMessage = 'message' in error ? error.message : undefined
    if (typeof maybeStatusMessage === 'string' && maybeStatusMessage) return maybeStatusMessage
    if (typeof maybeMessage === 'string' && maybeMessage) return maybeMessage
  }
  return fallback
}
