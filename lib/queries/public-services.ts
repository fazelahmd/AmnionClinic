import 'server-only'
import { getPrisma } from '@/lib/db'
import { withPublicQueryTimeout } from '@/lib/queries/public-query-timeout'

export interface PublicServiceOverride {
  slug: string
  title: string
  /** Ringkasan singkat — overrides heroDesc/detailDesc kalau ada. */
  description: string
  /** HTML konten panjang (Tiptap output). Kosong kalau belum diisi. */
  content: string
  iconName: string | null
  pilar: string
}

interface DbService {
  slug: string
  pilar: string
  title: string
  description: string
  content: string
  iconName: string | null
}

function toPublic(row: DbService): PublicServiceOverride {
  return {
    slug: row.slug,
    pilar: row.pilar,
    title: row.title,
    description: row.description,
    content: row.content,
    iconName: row.iconName,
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
          isActive: true,
        },
      }),
    )
    if (!row || !row.isActive) return null
    return toPublic(row)
  } catch {
    return null
  }
}
