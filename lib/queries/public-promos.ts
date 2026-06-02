import 'server-only'
import { getPrisma } from '@/lib/db'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'

export interface PublicPromo {
  id: string
  title: string
  caption: string
  photos: string[]
  waMessage: string
  ctaLabel: string
  eventDate: Date | null
  displayOrder: number
}

const DEFAULT_CTA_LABEL = 'Daftar via WhatsApp'

interface Options {
  /** Batas jumlah promo yang dikembalikan. Default = semua aktif. */
  limit?: number
}

export async function getPublicPromos(options: Options = {}): Promise<PublicPromo[]> {
  const { limit } = options
  try {
    const prisma = getPrisma()
    const rows = await withPublicQueryTimeout(
      prisma.promo.findMany({
        where: { isActive: true, photos: { isEmpty: false } },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        take: limit,
        select: {
          id: true,
          title: true,
          caption: true,
          photos: true,
          waMessage: true,
          ctaLabel: true,
          eventDate: true,
          displayOrder: true,
        },
      }),
    )

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      caption: row.caption,
      photos: row.photos,
      waMessage: row.waMessage,
      ctaLabel: row.ctaLabel?.trim() || DEFAULT_CTA_LABEL,
      eventDate: row.eventDate,
      displayOrder: row.displayOrder,
    }))
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return []
  }
}
