import 'server-only'
import type { DayOfWeek, SpecType } from '@prisma/client'
import { getPrisma } from '@/lib/db'
import { DOCTORS as STATIC_DOCTORS } from '@/lib/data/doctors'
import { SPEC_CONFIG } from '@/lib/data/doctor-spec'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'
import type { DoctorCardData } from '@/components/public/DoctorCard'

export interface PublicDoctor extends DoctorCardData {
  slug: string
  bio: string
  specialization: string
  title: string
  services?: string[]
}

const DAY_SHORT: Record<DayOfWeek, string> = {
  SENIN: 'Sen',
  SELASA: 'Sel',
  RABU: 'Rab',
  KAMIS: 'Kam',
  JUMAT: 'Jum',
  SABTU: 'Sab',
  MINGGU: 'Min',
}

const DEFAULT_SERVICES_BY_SPEC: Record<SpecType, string[]> = {
  OBGYN: ['Konsultasi obgyn', 'USG dan evaluasi kehamilan', 'Program hamil', 'Kesehatan reproduksi'],
  LAKTASI_BIDAN: ['Konseling laktasi', 'Persiapan menyusui', 'Pelekatan bayi', 'Postpartum care'],
  DOKTER_UMUM: ['Konsultasi dokter umum', 'Pemeriksaan kesehatan umum', 'Surat keterangan sehat', 'Rujukan dan tindak lanjut'],
  DOKTER_ANAK: ['Konsultasi anak', 'Imunisasi', 'Tumbuh kembang', 'Newborn care'],
  PSIKOLOG_TERAPIS: ['Konseling keluarga', 'Psikologi anak', 'Play therapy', 'Parent coaching'],
  ESTETIKA_DERMATO: ['Facial aman bumil dan busui', 'Evaluasi skincare', 'Vaginal care', 'Treatment estetika'],
  WELLNESS_NUTRISI: ['Konsultasi nutrisi', 'Infus vitamin', 'Skin booster', 'Postpartum recovery'],
}

const TIME_SLOT_RE = /^([01]?\d|2[0-3])(?:(?::|\.)([0-5]\d))?$/
const TIME_RANGE_RE =
  /^([01]?\d|2[0-3])(?:(?::|\.)([0-5]\d))?\s*(?:-|–|—)\s*([01]?\d|2[0-3])(?:(?::|\.)([0-5]\d))?$/

function normalizeScheduleTime(raw: string): string | null {
  const token = raw.trim().replace(/[;,.]+$/g, '')
  const match = token.match(TIME_SLOT_RE)
  if (!match) return null

  return `${match[1].padStart(2, '0')}:${match[2] ?? '00'}`
}

function timeLabel(raw: string): string {
  const normalized = normalizeScheduleTime(raw)
  if (!normalized) return raw
  return normalized.replace(':', '.')
}

function rangeLabel(raw: string): string | null {
  const match = raw.trim().match(TIME_RANGE_RE)
  if (!match) return null

  const start = timeLabel(`${match[1]}${match[2] ? `:${match[2]}` : ''}`)
  const end = timeLabel(`${match[3]}${match[4] ? `:${match[4]}` : ''}`)
  return `${start} - ${end}`
}

function timeListLabel(value: string): string {
  const items = value
    .split(/[,;\n]+/)
    .flatMap((item) => {
      const range = rangeLabel(item)
      if (range) return [range]
      return item.split(/\s+/).map(timeLabel)
    })
    .map((item) => item.trim())
    .filter(Boolean)

  return items.length > 0 ? items.join(', ') : value
}

function scheduleTimeLabel(start: string, end: string): string {
  if (!end.trim()) return timeListLabel(start)
  return `${timeLabel(start)}–${timeLabel(end)}`
}

interface DbDoctor {
  id: string
  slug: string
  name: string
  title: string
  specialization: string
  specType: SpecType
  bio: string
  photoUrl: string | null
  isActive: boolean
  schedules: Array<{
    dayOfWeek: DayOfWeek
    timeStart: string
    timeEnd: string
    isAvailable: boolean
  }>
}

function dbToPublic(d: DbDoctor): PublicDoctor {
  const spec = SPEC_CONFIG[d.specType]
  return {
    id: d.slug,
    slug: d.slug,
    name: d.name,
    role: `${d.title} · ${d.specialization}`,
    badge: d.specialization || spec.label.split(' (')[0],
    tone: spec.tone,
    specType: d.specType,
    photoUrl: d.photoUrl,
    bio: d.bio,
    title: d.title,
    specialization: d.specialization,
    services: DEFAULT_SERVICES_BY_SPEC[d.specType],
    schedules: d.schedules
      .filter((s) => s.isAvailable)
      .map((s) => ({
        day: DAY_SHORT[s.dayOfWeek],
        time: scheduleTimeLabel(s.timeStart, s.timeEnd),
      })),
  }
}

function staticFallback(): PublicDoctor[] {
  return STATIC_DOCTORS.map((d) => ({
    id: d.slug,
    slug: d.slug,
    name: d.name,
    role: d.role,
    badge: d.badge,
    tone: d.tone,
    specType: d.specType,
    photoUrl: null,
    bio: d.bio,
    title: d.badge,
    specialization: d.role,
    services: d.services,
    schedules: d.schedules,
  }))
}

export async function getPublicDoctors(): Promise<PublicDoctor[]> {
  try {
    const prisma = getPrisma()
    const rows = await withPublicQueryTimeout(
      prisma.doctor.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        select: {
          id: true,
          slug: true,
          name: true,
          title: true,
          specialization: true,
          specType: true,
          bio: true,
          photoUrl: true,
          isActive: true,
          schedules: {
            select: {
              dayOfWeek: true,
              timeStart: true,
              timeEnd: true,
              isAvailable: true,
            },
            orderBy: { dayOfWeek: 'asc' },
          },
        },
      }),
    )
    if (rows.length === 0) return staticFallback()
    return rows.map(dbToPublic)
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return staticFallback()
  }
}

export async function getPublicDoctorBySlug(slug: string): Promise<PublicDoctor | null> {
  try {
    const prisma = getPrisma()
    const row = await withPublicQueryTimeout(
      prisma.doctor.findUnique({
        where: { slug },
        select: {
          id: true,
          slug: true,
          name: true,
          title: true,
          specialization: true,
          specType: true,
          bio: true,
          photoUrl: true,
          isActive: true,
          schedules: {
            select: {
              dayOfWeek: true,
              timeStart: true,
              timeEnd: true,
              isAvailable: true,
            },
            orderBy: { dayOfWeek: 'asc' },
          },
        },
      }),
    )
    if (!row || !row.isActive) {
      const staticHit = STATIC_DOCTORS.find((d) => d.slug === slug)
      if (!staticHit) return null
      return staticFallback().find((d) => d.slug === slug) ?? null
    }
    return dbToPublic(row)
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return staticFallback().find((d) => d.slug === slug) ?? null
  }
}
