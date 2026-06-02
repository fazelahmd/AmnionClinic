import { DayOfWeek, Pilar, SpecType } from '@prisma/client'
import { SPEC_CONFIG } from '@/lib/data/doctor-spec'
import { sanitizeText } from '@/lib/sanitize'
import { slugify } from '@/lib/utils'

export const VALID_PILAR = new Set<string>(Object.values(Pilar))
export const VALID_SPEC = new Set<string>(Object.values(SpecType))
export const VALID_DAY = new Set<string>(Object.values(DayOfWeek))
export const TIME_SLOT_RE = '([01]?\\d|2[0-3])(?:(?::|\\.)([0-5]\\d))?'
const TIME_SLOT_FULL_RE = new RegExp(`^${TIME_SLOT_RE}$`)
const TIME_RANGE_RE = new RegExp(`^${TIME_SLOT_RE}\\s*(?:-|–|—)\\s*${TIME_SLOT_RE}$`)

export const DOCTOR_SELECT = {
  id: true,
  slug: true,
  name: true,
  title: true,
  specialization: true,
  pilar: true,
  specType: true,
  bio: true,
  photoUrl: true,
  isActive: true,
  displayOrder: true,
  schedules: {
    select: {
      id: true,
      dayOfWeek: true,
      timeStart: true,
      timeEnd: true,
      isAvailable: true,
    },
    orderBy: { dayOfWeek: 'asc' as const },
  },
  createdAt: true,
  updatedAt: true,
} as const

interface SchedulePayload {
  dayOfWeek?: unknown
  times?: unknown
  timeStart?: unknown
  timeEnd?: unknown
  isAvailable?: unknown
}

export interface DoctorPayload {
  name?: unknown
  slug?: unknown
  title?: unknown
  specialization?: unknown
  pilar?: unknown
  specType?: unknown
  bio?: unknown
  photoUrl?: unknown
  isActive?: unknown
  displayOrder?: unknown
  schedules?: unknown
}

export interface ParsedDoctor {
  name: string
  slug: string
  title: string
  specialization: string
  pilar: Pilar
  specType: SpecType
  bio: string
  photoUrl: string | null
  isActive: boolean
  displayOrder: number
  schedules: Array<{
    dayOfWeek: DayOfWeek
    timeStart: string
    timeEnd: string
    isAvailable: boolean
  }>
}

function normalizeTimeSlot(raw: string): string | null {
  const token = raw.trim().replace(/[;,.]+$/g, '')
  if (!token) return null

  const match = token.match(TIME_SLOT_FULL_RE)
  if (!match) return null

  const hour = match[1].padStart(2, '0')
  const minute = match[2] ?? '00'
  return `${hour}:${minute}`
}

function normalizeTimeRange(raw: string): string | null {
  const match = raw.trim().match(TIME_RANGE_RE)
  if (!match) return null

  const start = normalizeTimeSlot(`${match[1]}${match[2] ? `:${match[2]}` : ''}`)
  const end = normalizeTimeSlot(`${match[3]}${match[4] ? `:${match[4]}` : ''}`)
  if (!start || !end) return null
  if (start >= end) return null

  return `${start} - ${end}`
}

function parseScheduleTimeItems(value: unknown) {
  const raw = sanitizeText(value, { maxLength: 240, multiline: true })
  const segments = raw
    .split(/[,;\n]+/)
    .map((segment) => segment.trim())
    .filter(Boolean)
  const items: string[] = []
  const invalid: string[] = []
  const seen = new Set<string>()

  for (const segment of segments) {
    const range = normalizeTimeRange(segment)
    if (range) {
      if (!seen.has(range)) {
        seen.add(range)
        items.push(range)
      }
      continue
    }

    const tokens = segment.split(/\s+/).filter(Boolean)
    for (const token of tokens) {
      const slot = normalizeTimeSlot(token)
      if (!slot) {
        invalid.push(token)
        continue
      }
      if (!seen.has(slot)) {
        seen.add(slot)
        items.push(slot)
      }
    }
  }

  return { items, invalid }
}

export function parseDoctorPayload(
  payload: DoctorPayload,
  errors: Record<string, string>,
): ParsedDoctor {
  const name = sanitizeText(payload.name, { maxLength: 120 })
  const titleField = sanitizeText(payload.title, { maxLength: 60 })
  const specialization = sanitizeText(payload.specialization, { maxLength: 120 })
  const specTypeRaw = sanitizeText(payload.specType, { maxLength: 40 }).toUpperCase()
  const bio = sanitizeText(payload.bio, { maxLength: 4000, multiline: true })
  const photoUrlRaw = sanitizeText(payload.photoUrl, { maxLength: 600 })
  const slugRaw = sanitizeText(payload.slug, { maxLength: 120 })
  const slug = slugRaw ? slugify(slugRaw) : slugify(name)

  // Pilar di-derive dari specType. Field pilar di payload diabaikan.
  const specType = VALID_SPEC.has(specTypeRaw) ? (specTypeRaw as SpecType) : null
  const pilar = specType ? SPEC_CONFIG[specType].pilar : null

  if (name.length < 2) errors.name = 'Nama dokter minimal 2 karakter.'
  if (!titleField) errors.title = 'Gelar / title wajib diisi.'
  if (!specialization) errors.specialization = 'Kategori tampilan publik wajib diisi.'
  if (specTypeRaw && !specType) errors.specType = 'Kategori tampilan tidak valid.'
  if (!bio) errors.bio = 'Bio singkat wajib diisi.'
  if (!slug) errors.slug = 'Slug tidak valid.'

  let displayOrder = 0
  if (typeof payload.displayOrder === 'number' && Number.isFinite(payload.displayOrder)) {
    displayOrder = Math.max(0, Math.trunc(payload.displayOrder))
  } else if (typeof payload.displayOrder === 'string' && payload.displayOrder.trim()) {
    const n = Number(payload.displayOrder)
    if (Number.isFinite(n)) displayOrder = Math.max(0, Math.trunc(n))
  }

  const isActive = payload.isActive === undefined ? true : Boolean(payload.isActive)

  const schedulesRaw = Array.isArray(payload.schedules) ? payload.schedules : []
  const seenDays = new Set<DayOfWeek>()
  const schedules: ParsedDoctor['schedules'] = []
  for (let i = 0; i < schedulesRaw.length; i += 1) {
    const item = schedulesRaw[i] as SchedulePayload
    const dayRaw =
      typeof item.dayOfWeek === 'string' ? item.dayOfWeek.toUpperCase() : ''
    const rawTimes = item.times ?? item.timeStart
    const { items, invalid } = parseScheduleTimeItems(rawTimes)
    const isAvailable = item.isAvailable === undefined ? true : Boolean(item.isAvailable)

    if (!VALID_DAY.has(dayRaw)) {
      errors[`schedules.${i}.dayOfWeek`] = 'Hari tidak valid.'
      continue
    }
    const day = dayRaw as DayOfWeek
    if (seenDays.has(day)) {
      errors[`schedules.${i}.dayOfWeek`] = 'Hari duplikat.'
      continue
    }
    if (items.length === 0) {
      errors[`schedules.${i}.time`] = 'Isi minimal satu jam praktik.'
      continue
    }
    if (invalid.length > 0) {
      errors[`schedules.${i}.time`] =
        'Format jam praktik harus seperti 09:00, 10.30, 12, atau 09:00 - 11:00.'
      continue
    }

    seenDays.add(day)
    schedules.push({
      dayOfWeek: day,
      timeStart: items.join(', '),
      timeEnd: '',
      isAvailable,
    })
  }

  return {
    name,
    slug,
    title: titleField,
    specialization,
    pilar: pilar ?? Pilar.KEHAMILAN,
    specType: specType ?? SpecType.OBGYN,
    bio,
    photoUrl: photoUrlRaw || null,
    isActive,
    displayOrder,
    schedules,
  }
}
