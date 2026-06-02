import 'server-only'
import { getPrisma } from '@/lib/db'
import { CLASSES as STATIC_CLASSES, type ClassItem } from '@/lib/data/classes'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'
import type { ClassCardData } from '@/components/public/ClassCard'

export interface PublicClass extends Omit<ClassCardData, 'imageIcon'> {
  /** Phosphor icon name (resolved by ClassIcon component). */
  imageIcon: ClassItem['imageIcon']
  /** Foto cover kelas. */
  photoUrl: string | null
  /** Kelas berulang vs sesi spesifik (heuristik dari static fallback). */
  recurring: boolean
}

interface DbClass {
  id: string
  title: string
  description: string
  scheduleDay: string
  scheduleTime: string
  price: number
  priceOld: number | null
  quota: number
  registeredCount: number
  isActive: boolean
  nextSession: Date | null
  photoUrl: string | null
}

/**
 * DB hanya menyimpan field operasional (judul, jadwal, harga, kuota).
 * Field visual (badge, tone, ikon, recurring) berasal dari static seed
 * — di-lookup by ID. Kelas baru yang dibuat admin pakai default rose.
 */
const STATIC_BY_ID: Record<string, ClassItem> = Object.fromEntries(
  STATIC_CLASSES.map((c) => [c.id, c]),
)

const CLASS_PHOTO_BY_ID: Record<string, string> = {
  'prenatal-yoga':
    '/images/cards/classes/amnion-class-prenatal-yoga-trimester-2-3-1600x1200.webp',
  'senam-hamil':
    '/images/cards/classes/amnion-class-senam-hamil-28-minggu-plus-1600x1200.webp',
  'workshop-mpasi':
    '/images/cards/classes/amnion-class-workshop-mpasi-pertama-demo-masak-1600x1200.webp',
  'workshop-newborn':
    '/images/cards/classes/amnion-class-workshop-newborn-care-calon-orang-tua-1600x1200.webp',
  'kelas-laktasi':
    '/images/cards/classes/amnion-class-laktasi-menyusui-konselor-busui-1600x1200.webp',
  'live-adhd-parenting':
    '/images/cards/classes/amnion-class-live-adhd-parenting-psikolog-anak-1600x1200.webp',
}

function quotaLabel(quota: number, registered: number): number | string {
  if (quota <= 0) return 'Tanpa batas'
  const remaining = Math.max(0, quota - registered)
  if (remaining === 0) return 'Penuh'
  return `${remaining} slot tersisa`
}

function dbToPublic(c: DbClass): PublicClass {
  const fallback = STATIC_BY_ID[c.id]
  const tone = fallback?.tone ?? 'rose'
  const badge = fallback?.badge ?? `Kelas · ${c.scheduleDay}`
  const imageIcon = fallback?.imageIcon ?? 'PersonSimpleTaiChi'
  const imageLabel =
    fallback?.imageLabel ?? `[ FOTO KELAS · ${c.title.toUpperCase()} ]`
  const recurring = fallback?.recurring ?? !c.nextSession

  return {
    id: c.id,
    title: c.title,
    description: c.description,
    badge,
    tone,
    scheduleDay: c.scheduleDay,
    scheduleTime: c.scheduleTime,
    quota: quotaLabel(c.quota, c.registeredCount),
    price: c.price,
    priceOld: c.priceOld,
    imageLabel,
    imageIcon,
    photoUrl: c.photoUrl ?? CLASS_PHOTO_BY_ID[c.id] ?? null,
    recurring,
  }
}

function staticFallback(): PublicClass[] {
  return STATIC_CLASSES.map((c) => ({
    id: c.id,
    title: c.title,
    description: c.description,
    badge: c.badge,
    tone: c.tone,
    scheduleDay: c.scheduleDay,
    scheduleTime: c.scheduleTime,
    quota: c.quota,
    price: c.price,
    priceOld: c.priceOld ?? null,
    imageLabel: c.imageLabel,
    imageIcon: c.imageIcon,
    photoUrl: CLASS_PHOTO_BY_ID[c.id] ?? null,
    recurring: c.recurring,
  }))
}

export async function getPublicClasses(): Promise<PublicClass[]> {
  try {
    const prisma = getPrisma()
    const rows = await withPublicQueryTimeout(
      prisma.class.findMany({
        where: { isActive: true },
        orderBy: [{ nextSession: 'asc' }, { updatedAt: 'desc' }],
        select: {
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

export function pickRecurring(classes: PublicClass[]): PublicClass[] {
  return classes.filter((c) => c.recurring)
}
