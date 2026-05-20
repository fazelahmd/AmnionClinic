import { sanitizeText } from '@/lib/sanitize'

export const MAX_PHOTOS = 10

export const PROMO_SELECT = {
  id: true,
  title: true,
  caption: true,
  photos: true,
  waMessage: true,
  ctaLabel: true,
  eventDate: true,
  isActive: true,
  displayOrder: true,
  createdAt: true,
  updatedAt: true,
} as const

export interface PromoPayload {
  title?: unknown
  caption?: unknown
  photos?: unknown
  waMessage?: unknown
  ctaLabel?: unknown
  eventDate?: unknown
  isActive?: unknown
  displayOrder?: unknown
}

export interface ParsedPromo {
  title: string
  caption: string
  photos: string[]
  waMessage: string
  ctaLabel: string | null
  eventDate: Date | null
  isActive: boolean
  displayOrder: number
}

function parseEventDate(value: unknown): { date: Date | null; error?: string } {
  if (value === undefined || value === null || value === '') return { date: null }
  if (typeof value !== 'string') return { date: null, error: 'Tanggal event tidak valid.' }
  const raw = value.trim()
  if (!raw) return { date: null }
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw)
  const parsed = new Date(dateOnly ? `${raw}T00:00:00.000Z` : raw)
  if (Number.isNaN(parsed.getTime())) {
    return { date: null, error: 'Tanggal event tidak valid.' }
  }
  return { date: parsed }
}

function parsePhotos(value: unknown): { photos: string[]; error?: string } {
  if (!Array.isArray(value)) {
    return { photos: [], error: 'Foto promo wajib diunggah minimal 1.' }
  }
  const cleaned: string[] = []
  for (const raw of value) {
    const url = sanitizeText(raw, { maxLength: 600 })
    if (url) cleaned.push(url)
    if (cleaned.length >= MAX_PHOTOS) break
  }
  if (cleaned.length === 0) {
    return { photos: [], error: 'Foto promo wajib diunggah minimal 1.' }
  }
  return { photos: cleaned }
}

export function parsePromoPayload(
  payload: PromoPayload,
  errors: Record<string, string>,
): ParsedPromo {
  const title = sanitizeText(payload.title, { maxLength: 160 })
  const caption = sanitizeText(payload.caption, { maxLength: 2200, multiline: true })
  const waMessage = sanitizeText(payload.waMessage, { maxLength: 1000, multiline: true })
  const ctaLabelRaw = sanitizeText(payload.ctaLabel, { maxLength: 60 })

  if (title.length < 2) errors.title = 'Judul promo minimal 2 karakter.'
  if (caption.length < 10) errors.caption = 'Caption minimal 10 karakter.'
  if (!waMessage) errors.waMessage = 'Pesan WhatsApp wajib diisi.'

  const { photos, error: photosError } = parsePhotos(payload.photos)
  if (photosError) errors.photos = photosError

  const { date: eventDate, error: eventDateError } = parseEventDate(payload.eventDate)
  if (eventDateError) errors.eventDate = eventDateError

  let displayOrder = 0
  if (typeof payload.displayOrder === 'number' && Number.isFinite(payload.displayOrder)) {
    displayOrder = Math.max(0, Math.trunc(payload.displayOrder))
  } else if (typeof payload.displayOrder === 'string' && payload.displayOrder.trim()) {
    const n = Number(payload.displayOrder)
    if (Number.isFinite(n)) displayOrder = Math.max(0, Math.trunc(n))
  }

  const isActive = payload.isActive === undefined ? true : Boolean(payload.isActive)

  return {
    title,
    caption,
    photos,
    waMessage,
    ctaLabel: ctaLabelRaw || null,
    eventDate,
    isActive,
    displayOrder,
  }
}
