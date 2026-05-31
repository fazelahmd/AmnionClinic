import 'server-only'

const DEFAULT_TIMEOUT_MS = 2500

function getTimeoutMs(): number {
  const value = Number(process.env.PUBLIC_QUERY_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS)
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_TIMEOUT_MS
}

export function withPublicQueryTimeout<T>(query: Promise<T>): Promise<T> {
  const timeoutMs = getTimeoutMs()
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Public query timed out after ${timeoutMs}ms`))
    }, timeoutMs)
  })

  return Promise.race([query, timeout]).finally(() => {
    if (timeoutId) clearTimeout(timeoutId)
  })
}
