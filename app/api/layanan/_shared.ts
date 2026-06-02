import { Pilar } from '@prisma/client'
import { sanitizeHtml, sanitizeText } from '@/lib/sanitize'
import { slugify } from '@/lib/utils'

export const VALID_PILAR = new Set<string>(Object.values(Pilar))

export const SERVICE_SELECT = {
  id: true,
  slug: true,
  pilar: true,
  title: true,
  description: true,
  content: true,
  iconName: true,
  heroImageUrl: true,
  heroImageAlt: true,
  facilityImageUrl: true,
  facilityImageAlt: true,
  isActive: true,
  displayOrder: true,
  updatedAt: true,
} as const

export interface ServicePayload {
  slug?: unknown
  pilar?: unknown
  title?: unknown
  description?: unknown
  content?: unknown
  iconName?: unknown
  heroImageUrl?: unknown
  heroImageAlt?: unknown
  facilityImageUrl?: unknown
  facilityImageAlt?: unknown
  isActive?: unknown
  displayOrder?: unknown
}

export interface ParsedService {
  slug: string
  pilar: Pilar
  title: string
  description: string
  content: string
  iconName: string | null
  heroImageUrl: string | null
  heroImageAlt: string | null
  facilityImageUrl: string | null
  facilityImageAlt: string | null
  isActive: boolean
  displayOrder: number
}

export function parseServicePayload(
  payload: ServicePayload,
  errors: Record<string, string>,
): ParsedService {
  const title = sanitizeText(payload.title, { maxLength: 120 })
  const description = sanitizeText(payload.description, { maxLength: 600, multiline: true })
  const content = sanitizeHtml(payload.content, { maxLength: 50_000 })
  const iconRaw = sanitizeText(payload.iconName, { maxLength: 60 })
  const heroImageUrl = sanitizeText(payload.heroImageUrl, { maxLength: 500 })
  const heroImageAlt = sanitizeText(payload.heroImageAlt, { maxLength: 220, multiline: true })
  const facilityImageUrl = sanitizeText(payload.facilityImageUrl, { maxLength: 500 })
  const facilityImageAlt = sanitizeText(payload.facilityImageAlt, { maxLength: 220, multiline: true })
  const slugRaw = sanitizeText(payload.slug, { maxLength: 120 })
  const slug = slugRaw ? slugify(slugRaw) : slugify(title)
  const pilarRaw = sanitizeText(payload.pilar, { maxLength: 32 }).toUpperCase()

  if (title.length < 2) errors.title = 'Judul minimal 2 karakter.'
  if (description.length < 10) errors.description = 'Ringkasan minimal 10 karakter.'
  if (!slug) errors.slug = 'Slug tidak valid.'
  if (!VALID_PILAR.has(pilarRaw)) errors.pilar = 'Pilar tidak valid.'

  // Hanya allow karakter aman untuk iconName (Phosphor naming: PascalCase)
  let iconName: string | null = null
  if (iconRaw) {
    if (!/^[A-Za-z][A-Za-z0-9]*$/.test(iconRaw)) {
      errors.iconName = 'Nama ikon harus huruf saja (PascalCase Phosphor).'
    } else {
      iconName = iconRaw
    }
  }

  let displayOrder = 0
  if (typeof payload.displayOrder === 'number' && Number.isFinite(payload.displayOrder)) {
    displayOrder = Math.max(0, Math.trunc(payload.displayOrder))
  } else if (typeof payload.displayOrder === 'string' && payload.displayOrder.trim()) {
    const n = Number(payload.displayOrder)
    if (Number.isFinite(n)) displayOrder = Math.max(0, Math.trunc(n))
  }

  const isActive = payload.isActive === undefined ? true : Boolean(payload.isActive)

  return {
    slug,
    pilar: (VALID_PILAR.has(pilarRaw) ? pilarRaw : Pilar.KEHAMILAN) as Pilar,
    title,
    description,
    content,
    iconName,
    heroImageUrl: heroImageUrl || null,
    heroImageAlt: heroImageAlt || null,
    facilityImageUrl: facilityImageUrl || null,
    facilityImageAlt: facilityImageAlt || null,
    isActive,
    displayOrder,
  }
}
