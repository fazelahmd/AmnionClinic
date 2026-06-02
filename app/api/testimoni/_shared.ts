import { sanitizeText } from '@/lib/sanitize'
import { getInitials } from '@/lib/utils'

export const TESTIMONIAL_SELECT = {
  id: true,
  name: true,
  role: true,
  content: true,
  rating: true,
  avatarUrl: true,
  avatarInitials: true,
  isPublished: true,
  displayOrder: true,
  createdAt: true,
} as const

export interface TestimonialPayload {
  name?: unknown
  role?: unknown
  content?: unknown
  rating?: unknown
  avatarUrl?: unknown
  avatarInitials?: unknown
  isPublished?: unknown
  displayOrder?: unknown
}

export interface ParsedTestimonial {
  name: string
  role: string | null
  content: string
  rating: number
  avatarUrl: string | null
  avatarInitials: string
  isPublished: boolean
  displayOrder: number
}

function parseRating(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.min(5, Math.max(1, Math.trunc(value)))
  }
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value)
    if (Number.isFinite(n)) return Math.min(5, Math.max(1, Math.trunc(n)))
  }
  return null
}

function parseDisplayOrder(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.trunc(value))
  }
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value)
    if (Number.isFinite(n)) return Math.max(0, Math.trunc(n))
  }
  return 0
}

export function parseTestimonialPayload(
  payload: TestimonialPayload,
  errors: Record<string, string>,
): ParsedTestimonial {
  const name = sanitizeText(payload.name, { maxLength: 120 })
  const role = sanitizeText(payload.role, { maxLength: 140 })
  const content = sanitizeText(payload.content, { maxLength: 1500, multiline: true })
  const avatarUrl = sanitizeText(payload.avatarUrl, { maxLength: 500 })
  const avatarRaw = sanitizeText(payload.avatarInitials, { maxLength: 4 }).toUpperCase()

  if (name.length < 2) errors.name = 'Nama minimal 2 karakter.'
  if (content.length < 10) errors.content = 'Testimoni minimal 10 karakter.'

  const rating = parseRating(payload.rating)
  if (rating === null) {
    errors.rating = 'Rating harus 1–5.'
  }

  const avatarInitials = avatarRaw || getInitials(name).slice(0, 4)

  const isPublished = payload.isPublished === undefined ? false : Boolean(payload.isPublished)
  const displayOrder = parseDisplayOrder(payload.displayOrder)

  return {
    name,
    role: role || null,
    content,
    rating: rating ?? 5,
    avatarUrl: avatarUrl || null,
    avatarInitials,
    isPublished,
    displayOrder,
  }
}
