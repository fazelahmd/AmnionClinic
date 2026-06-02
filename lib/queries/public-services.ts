import 'server-only'
import { getPrisma } from '@/lib/db'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'

export interface PublicServiceOverride {
  slug: string
  title: string
  /** Ringkasan singkat — overrides heroDesc/detailDesc kalau ada. */
  description: string
  /** HTML konten panjang (Tiptap output). Kosong kalau belum diisi. */
  content: string
  iconName: string | null
  heroImageUrl: string | null
  heroImageAlt: string | null
  facilityImageUrl: string | null
  facilityImageAlt: string | null
  pilar: string
}

interface DbService {
  slug: string
  pilar: string
  title: string
  description: string
  content: string
  iconName: string | null
  heroImageUrl: string | null
  heroImageAlt: string | null
  facilityImageUrl: string | null
  facilityImageAlt: string | null
}

function toPublic(row: DbService): PublicServiceOverride {
  return {
    slug: row.slug,
    pilar: row.pilar,
    title: row.title,
    description: row.description,
    content: row.content,
    iconName: row.iconName,
    heroImageUrl: row.heroImageUrl,
    heroImageAlt: row.heroImageAlt,
    facilityImageUrl: row.facilityImageUrl,
    facilityImageAlt: row.facilityImageAlt,
  }
}

export async function getPublicServices(): Promise<PublicServiceOverride[]> {
  try {
    const prisma = getPrisma()
    const rows = await withPublicQueryTimeout(
      prisma.service.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
        select: {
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
        },
      }),
    )
    return rows.map(toPublic)
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return []
  }
}

/**
 * Ambil satu layanan aktif berdasarkan slug.
 * Returns null kalau tidak ada di DB atau DB unreachable — caller falls back ke static data.
 */
export async function getPublicServiceBySlug(slug: string): Promise<PublicServiceOverride | null> {
  try {
    const prisma = getPrisma()
    const row = await withPublicQueryTimeout(
      prisma.service.findUnique({
        where: { slug },
        select: {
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
        },
      }),
    )
    if (!row || !row.isActive) return null
    return toPublic(row)
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return null
  }
}
