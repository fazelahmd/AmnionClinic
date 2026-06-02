import 'server-only'
import { getPrisma } from '@/lib/db'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'
import { getInitials } from '@/lib/utils'

export type TestimonialTone = 'rose' | 'sage' | 'champagne'

export interface PublicTestimonial {
  id: string
  name: string
  role: string
  content: string
  rating: number
  avatarUrl: string | null
  initials: string
  tone: TestimonialTone
}

const TONE_CYCLE: TestimonialTone[] = ['rose', 'sage', 'champagne']

const STATIC_FALLBACK: PublicTestimonial[] = [
  {
    id: 'fallback-1',
    name: 'Anisa Suherman',
    role: 'Pasien Prenatal · Trimester 3',
    content:
      'Sistem by appointment-nya luar biasa. Tidak perlu antri, dokternya langsung ada, dan suasana kliniknya sangat nyaman untuk ibu hamil. Suami juga betah nemenin.',
    rating: 5,
    avatarUrl: null,
    initials: 'AS',
    tone: 'rose',
  },
  {
    id: 'fallback-2',
    name: 'Rina Widyastuti',
    role: 'Peserta Workshop MPASI',
    content:
      'Workshop MPASI-nya sangat informatif. Anak saya jadi lebih lahap makan setelah mengikuti panduan dari dokter anak di sini. Ruang anaknya juga menyenangkan banget.',
    rating: 5,
    avatarUrl: null,
    initials: 'RW',
    tone: 'sage',
  },
  {
    id: 'fallback-3',
    name: 'Diah Permatasari',
    role: 'Pasien Beauty & Wellness',
    content:
      'Treatment beauty-nya aman untuk bumil dan hasilnya nyata. Tidak perlu khawatir soal kandungan produk — semua sudah dikurasi dokter dan dijelaskan satu per satu.',
    rating: 5,
    avatarUrl: null,
    initials: 'DP',
    tone: 'champagne',
  },
]

interface Options {
  /** Batas jumlah testimoni yang dikembalikan. Default = semua published. */
  limit?: number
}

export async function getPublicTestimonials(options: Options = {}): Promise<PublicTestimonial[]> {
  const limit = options.limit
  try {
    const prisma = getPrisma()
    const rows = await withPublicQueryTimeout(
      prisma.testimonial.findMany({
        where: { isPublished: true },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        take: limit,
        select: {
          id: true,
          name: true,
          role: true,
          content: true,
          rating: true,
          avatarUrl: true,
          avatarInitials: true,
        },
      }),
    )
    if (rows.length === 0) {
      return limit ? STATIC_FALLBACK.slice(0, limit) : STATIC_FALLBACK
    }
    return rows.map((row, index) => ({
      id: row.id,
      name: row.name,
      role: row.role ?? '',
      content: row.content,
      rating: row.rating,
      avatarUrl: row.avatarUrl,
      initials: row.avatarInitials || getInitials(row.name),
      tone: TONE_CYCLE[index % TONE_CYCLE.length],
    }))
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return limit ? STATIC_FALLBACK.slice(0, limit) : STATIC_FALLBACK
  }
}
