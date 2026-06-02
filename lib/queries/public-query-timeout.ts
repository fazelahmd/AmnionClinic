import 'server-only'

const DEFAULT_TIMEOUT_MS = 2500
const TRANSIENT_DB_ERROR_MARKERS = [
  'EMAXCONNSESSION',
  'max clients reached',
  'P1001',
  'DatabaseNotReachable',
  "Can't reach database server",
  'Public query timed out',
]

export class PublicQueryTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`Public query timed out after ${timeoutMs}ms`)
    this.name = 'PublicQueryTimeoutError'
  }
}

function getTimeoutMs(): number {
  const value = Number(process.env.PUBLIC_QUERY_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS)
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_TIMEOUT_MS
}

function errorIncludes(error: unknown, needle: string, depth = 0): boolean {
  if (depth > 4 || error == null) return false
  if (typeof error === 'string') return error.includes(needle)
  if (error instanceof Error) {
    return (
      error.name.includes(needle) ||
      error.message.includes(needle) ||
      errorIncludes((error as { cause?: unknown }).cause, needle, depth + 1)
    )
  }
  if (typeof error !== 'object') return false

  const record = error as Record<string, unknown>
  return (
    errorIncludes(record.code, needle, depth + 1) ||
    errorIncludes(record.message, needle, depth + 1) ||
    errorIncludes(record.originalCode, needle, depth + 1) ||
    errorIncludes(record.originalMessage, needle, depth + 1) ||
    errorIncludes(record.cause, needle, depth + 1) ||
    errorIncludes(record.meta, needle, depth + 1)
  )
}

export function isTransientPublicQueryError(error: unknown): boolean {
  return (
    error instanceof PublicQueryTimeoutError ||
    TRANSIENT_DB_ERROR_MARKERS.some((marker) => errorIncludes(error, marker))
  )
}

export function rethrowTransientPublicQueryError(error: unknown): void {
  if (isTransientPublicQueryError(error)) throw error
}

export function withPublicQueryTimeout<T>(query: Promise<T>): Promise<T> {
  const timeoutMs = getTimeoutMs()
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new PublicQueryTimeoutError(timeoutMs))
    }, timeoutMs)
  })

  return Promise.race([query, timeout]).finally(() => {
    if (timeoutId) clearTimeout(timeoutId)
  })
}
