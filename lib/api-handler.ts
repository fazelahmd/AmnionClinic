import { NextResponse, type NextRequest } from 'next/server'
import { ApiError } from '@/lib/auth'

type RouteContext<P = Record<string, string>> = { params: P }

type RouteHandler<P = Record<string, string>> = (
  request: NextRequest,
  context: RouteContext<P>,
) => Promise<NextResponse> | NextResponse

interface ApiHandlerOptions {
  /** Pesan untuk respons 500 fallback (server error tak terduga). */
  fallbackError?: string
  /** Pesan untuk respons 503 ketika DATABASE_URL belum dikonfigurasi. */
  dbUnavailableError?: string
  /**
   * Dipanggil setelah error tertangkap dan sebelum respons dikirim.
   * Berguna untuk logging atau telemetry. Tidak dipanggil untuk ApiError
   * (yang sudah expected, mis. 401/404) atau DB-not-configured.
   */
  onUnexpectedError?: (error: unknown) => void
}

const DEFAULT_FALLBACK = 'Terjadi kesalahan pada server.'
const DEFAULT_DB_UNAVAILABLE = 'Database belum dikonfigurasi.'

function isDynamicServerUsageError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    (error as { digest?: unknown }).digest === 'DYNAMIC_SERVER_USAGE'
  )
}

function errorIncludes(error: unknown, needle: string, depth = 0): boolean {
  if (depth > 4 || error == null) return false
  if (typeof error === 'string') return error.includes(needle)
  if (error instanceof Error && error.message.includes(needle)) return true
  if (typeof error !== 'object') return false

  const record = error as Record<string, unknown>
  return (
    errorIncludes(record.message, needle, depth + 1) ||
    errorIncludes(record.originalMessage, needle, depth + 1) ||
    errorIncludes(record.cause, needle, depth + 1) ||
    errorIncludes(record.meta, needle, depth + 1)
  )
}

function isDbPoolExhaustedError(error: unknown) {
  return errorIncludes(error, 'EMAXCONNSESSION') || errorIncludes(error, 'max clients reached')
}

/**
 * Bungkus route handler dengan error-handling konsisten:
 *  - ApiError → status yang dibawa error (mis. 401 dari requireAdmin)
 *  - DATABASE_URL not configured → 503
 *  - lainnya → 500 dengan pesan fallback
 *
 * Inner try/catch untuk Prisma-specific errors (P2002, P2025, dsb.) tetap
 * ditulis di handler — wrapper hanya menangani error generik di luar.
 */
export function withApiHandler<P = Record<string, string>>(
  handler: RouteHandler<P>,
  options: ApiHandlerOptions = {},
): (request: NextRequest, context: RouteContext<P>) => Promise<NextResponse> {
  const fallback = options.fallbackError ?? DEFAULT_FALLBACK
  const dbUnavailable = options.dbUnavailableError ?? DEFAULT_DB_UNAVAILABLE

  return async (request, context) => {
    try {
      return await handler(request, context)
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json({ error: error.message }, { status: error.status })
      }
      if (error instanceof Error && error.message === 'DATABASE_URL is not configured') {
        return NextResponse.json({ error: dbUnavailable }, { status: 503 })
      }
      if (isDbPoolExhaustedError(error)) {
        return NextResponse.json(
          { error: 'Koneksi database sedang penuh. Coba lagi beberapa saat.' },
          { status: 503 },
        )
      }
      if (options.onUnexpectedError) {
        options.onUnexpectedError(error)
      } else if (!isDynamicServerUsageError(error)) {
        console.error('Unexpected API error', error)
      }
      return NextResponse.json({ error: fallback }, { status: 500 })
    }
  }
}
