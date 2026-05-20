import 'server-only'
import type { DayOfWeek, SpecType } from '@prisma/client'
import { getPrisma } from '@/lib/db'
import { DOCTORS as STATIC_DOCTORS } from '@/lib/data/doctors'
import { SPEC_CONFIG } from '@/lib/data/doctor-spec'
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

function hhmmToHourLabel(hhmm: string): string {
  const [h] = hhmm.split(':')
  return h?.replace(/^0/, '') ?? hhmm
}

function timeRangeLabel(start: string, end: string): string {
  return `${hhmmToHourLabel(start).padStart(2, '0')}–${hhmmToHourLabel(end).padStart(2, '0')}`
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
    badge: spec.label.split(' (')[0],
    tone: spec.tone,
    specType: d.specType,
    photoUrl: d.photoUrl,
    bio: d.bio,
    title: d.title,
    specialization: d.specialization,
    schedules: d.schedules
      .filter((s) => s.isAvailable)
      .map((s) => ({
        day: DAY_SHORT[s.dayOfWeek],
        time: timeRangeLabel(s.timeStart, s.timeEnd),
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
    const rows = await prisma.doctor.findMany({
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
    })
    if (rows.length === 0) return staticFallback()
    return rows.map(dbToPublic)
  } catch {
    return staticFallback()
  }
}

export async function getPublicDoctorBySlug(slug: string): Promise<PublicDoctor | null> {
  try {
    const prisma = getPrisma()
    const row = await prisma.doctor.findUnique({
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
    })
    if (!row || !row.isActive) {
      const staticHit = STATIC_DOCTORS.find((d) => d.slug === slug)
      if (!staticHit) return null
      return staticFallback().find((d) => d.slug === slug) ?? null
    }
    return dbToPublic(row)
  } catch {
    return staticFallback().find((d) => d.slug === slug) ?? null
  }
}
