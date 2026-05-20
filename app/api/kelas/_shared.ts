import { sanitizeText } from '@/lib/sanitize'

export const CLASS_SELECT = {
  id: true,
  title: true,
  description: true,
  scheduleDay: true,
  scheduleTime: true,
  price: true,
  priceOld: true,
  quota: true,
  registeredCount: true,
  isActive: true,
  nextSession: true,
  photoUrl: true,
  updatedAt: true,
} as const

export interface ClassPayload {
  title?: unknown
  description?: unknown
  scheduleDay?: unknown
  scheduleTime?: unknown
  price?: unknown
  priceOld?: unknown
  quota?: unknown
  isActive?: unknown
  nextSession?: unknown
  photoUrl?: unknown
}

export interface ParsedClass {
  title: string
  description: string
  scheduleDay: string
  scheduleTime: string
  price: number
  priceOld: number | null
  quota: number
  isActive: boolean
  nextSession: Date | null
  photoUrl: string | null
}

const MAX_PRICE = 1_000_000_000 // 1 milyar — guard against overflow
const MAX_QUOTA = 9_999

function parseNonNegativeInt(value: unknown, fallback = 0): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.trunc(value))
  }
  if (typeof value === 'string') {
    if (!value.trim()) return fallback
    const cleaned = value.replace(/[^\d]/g, '')
    if (!cleaned) return null
    const n = Number(cleaned)
    return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : null
  }
  return value === undefined || value === null ? fallback : null
}

function parseNextSession(value: unknown): { date: Date | null; error?: string } {
  if (value === undefined || value === null || value === '') return { date: null }
  if (typeof value !== 'string') return { date: null, error: 'Tanggal sesi tidak valid.' }

  // Accept YYYY-MM-DD or full ISO. Treat date-only as UTC midnight.
  const raw = value.trim()
  if (!raw) return { date: null }

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw)
  const parsed = new Date(dateOnly ? `${raw}T00:00:00.000Z` : raw)
  if (Number.isNaN(parsed.getTime())) {
    return { date: null, error: 'Tanggal sesi tidak valid.' }
  }
  return { date: parsed }
}

export function parseClassPayload(
  payload: ClassPayload,
  errors: Record<string, string>,
): ParsedClass {
  const title = sanitizeText(payload.title, { maxLength: 140 })
  const description = sanitizeText(payload.description, { maxLength: 2000, multiline: true })
  const scheduleDay = sanitizeText(payload.scheduleDay, { maxLength: 80 })
  const scheduleTime = sanitizeText(payload.scheduleTime, { maxLength: 80 })
  const photoUrl = sanitizeText(payload.photoUrl, { maxLength: 600 })

  if (title.length < 2) errors.title = 'Judul kelas minimal 2 karakter.'
  if (description.length < 10) errors.description = 'Deskripsi minimal 10 karakter.'
  if (!scheduleDay) errors.scheduleDay = 'Hari/jadwal wajib diisi.'
  if (!scheduleTime) errors.scheduleTime = 'Waktu wajib diisi.'

  const price = parseNonNegativeInt(payload.price)
  if (price === null) {
    errors.price = 'Harga harus berupa angka.'
  } else if (price > MAX_PRICE) {
    errors.price = 'Harga terlalu besar.'
  }

  let priceOld: number | null = null
  if (payload.priceOld !== undefined && payload.priceOld !== null && payload.priceOld !== '') {
    const parsed = parseNonNegativeInt(payload.priceOld, 0)
    if (parsed === null) {
      errors.priceOld = 'Harga coret harus berupa angka.'
    } else if (parsed > MAX_PRICE) {
      errors.priceOld = 'Harga coret terlalu besar.'
    } else if (parsed > 0 && price !== null && parsed <= price) {
      errors.priceOld = 'Harga coret harus lebih besar dari harga normal.'
    } else {
      priceOld = parsed > 0 ? parsed : null
    }
  }

  const quota = parseNonNegativeInt(payload.quota)
  if (quota === null) {
    errors.quota = 'Kuota harus berupa angka (0 = tanpa batas).'
  } else if (quota > MAX_QUOTA) {
    errors.quota = 'Kuota maksimal 9.999.'
  }

  const { date: nextSession, error: nextSessionError } = parseNextSession(payload.nextSession)
  if (nextSessionError) errors.nextSession = nextSessionError

  const isActive = payload.isActive === undefined ? true : Boolean(payload.isActive)

  return {
    title,
    description,
    scheduleDay,
    scheduleTime,
    price: price ?? 0,
    priceOld,
    quota: quota ?? 0,
    isActive,
    nextSession,
    photoUrl: photoUrl || null,
  }
}
