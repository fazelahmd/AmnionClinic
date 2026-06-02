import 'server-only'
import { ArticleCategory } from '@prisma/client'
import { getPrisma } from '@/lib/db'
import { ARTICLES as STATIC_ARTICLES } from '@/lib/data/articles'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'
import type { ServiceTone } from '@/lib/data/services'

export interface PublicArticle {
  slug: string
  title: string
  excerpt: string
  /** HTML siap render. */
  content: string
  category: string
  tone: ServiceTone
  readTime: string
  publishedAt: string
  coverUrl: string
  coverAlt: string
}

const CATEGORY_LABEL: Record<ArticleCategory, string> = {
  KEHAMILAN: 'Kehamilan',
  ANAK: 'Anak',
  NUTRISI: 'Nutrisi',
  BEAUTY: 'Beauty',
  WELLNESS: 'Wellness',
  PARENTING: 'Parenting',
}

const CATEGORY_TONE: Record<ArticleCategory, ServiceTone> = {
  KEHAMILAN: 'rose',
  BEAUTY: 'rose',
  ANAK: 'sage',
  PARENTING: 'sage',
  NUTRISI: 'champagne',
  WELLNESS: 'champagne',
}

interface ArticleCover {
  src: string
  alt: string
}

const ARTICLE_COVER_BY_SLUG: Record<string, ArticleCover> = {
  'kapan-mulai-prenatal-yoga-panduan-trimester': {
    src: '/images/yoga-class.webp',
    alt: 'Kelas prenatal yoga Amnion Clinic',
  },
  'perbedaan-usg-2d-3d-4d-dan-fetal-medicine': {
    src: '/images/Ruang-Obgyn.webp',
    alt: 'Ruang USG dan pemeriksaan kandungan Amnion Clinic',
  },
  'jadwal-vaksin-anak-lengkap-2026-idai-update': {
    src: '/images/child-room-full-view.webp',
    alt: 'Ruang pemeriksaan anak Amnion Clinic',
  },
  'skincare-aman-ibu-hamil-bahan-boleh-dan-hindari': {
    src: '/images/nature-view-ambience.webp',
    alt: 'Ruang treatment beauty Amnion Clinic',
  },
  'penyebab-anak-menolak-mpasi-dan-cara-mengatasi': {
    src: '/images/child-lounge-ambience.webp',
    alt: 'Area anak dan keluarga Amnion Clinic',
  },
}

const CATEGORY_FALLBACK_COVER: Record<ArticleCategory, ArticleCover> = {
  KEHAMILAN: {
    src: '/images/Ruang-Obgyn.webp',
    alt: 'Ruang konsultasi kandungan Amnion Clinic',
  },
  ANAK: {
    src: '/images/child-room-full-view.webp',
    alt: 'Ruang pemeriksaan anak Amnion Clinic',
  },
  NUTRISI: {
    src: '/images/child-lounge.webp',
    alt: 'Lounge anak Amnion Clinic',
  },
  BEAUTY: {
    src: '/images/nature-view-ambience.webp',
    alt: 'Ruang treatment beauty Amnion Clinic',
  },
  WELLNESS: {
    src: '/images/nature-view-room.webp',
    alt: 'Ruang wellness Amnion Clinic',
  },
  PARENTING: {
    src: '/images/lounge2.webp',
    alt: 'Area lounge keluarga Amnion Clinic',
  },
}

function fallbackCoverFor(a: Pick<DbArticle, 'slug' | 'category'>): ArticleCover {
  return ARTICLE_COVER_BY_SLUG[a.slug] ?? CATEGORY_FALLBACK_COVER[a.category]
}

function estimateReadTime(html: string): string {
  // Hapus tag, hitung kata, asumsi 200 wpm
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  const words = text ? text.split(' ').length : 0
  const minutes = Math.max(1, Math.round(words / 200))
  return `${minutes} menit`
}

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

interface DbArticle {
  slug: string
  title: string
  excerpt: string
  content: string
  coverUrl: string | null
  category: ArticleCategory
  publishedAt: Date | null
  updatedAt: Date
}

function dbToPublic(a: DbArticle): PublicArticle {
  const fallbackCover = fallbackCoverFor(a)

  return {
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    content: a.content,
    category: CATEGORY_LABEL[a.category],
    tone: CATEGORY_TONE[a.category],
    readTime: estimateReadTime(a.content),
    publishedAt: toISODate(a.publishedAt ?? a.updatedAt),
    coverUrl: a.coverUrl || fallbackCover.src,
    coverAlt: a.coverUrl ? a.title : fallbackCover.alt,
  }
}

function staticFallback(): PublicArticle[] {
  return STATIC_ARTICLES.map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    content: a.content.map((p) => `<p>${p}</p>`).join(''),
    category: a.category,
    tone: a.tone,
    readTime: a.readTime,
    publishedAt: a.publishedAt,
    coverUrl: a.cardImage.src,
    coverAlt: a.cardImage.alt,
  }))
}

export async function getPublicArticles(): Promise<PublicArticle[]> {
  try {
    const prisma = getPrisma()
    const rows = await withPublicQueryTimeout(
      prisma.article.findMany({
        where: { isPublished: true },
        orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
        select: {
          slug: true,
          title: true,
          excerpt: true,
          content: true,
          coverUrl: true,
          category: true,
          publishedAt: true,
          updatedAt: true,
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

export async function getPublicArticleBySlug(slug: string): Promise<PublicArticle | null> {
  try {
    const prisma = getPrisma()
    const row = await withPublicQueryTimeout(
      prisma.article.findUnique({
        where: { slug },
        select: {
          slug: true,
          title: true,
          excerpt: true,
          content: true,
          coverUrl: true,
          category: true,
          isPublished: true,
          publishedAt: true,
          updatedAt: true,
        },
      }),
    )
    if (!row || !row.isPublished) {
      // Fall back ke static (jangan crash kalau artikel lama)
      const fallback = STATIC_ARTICLES.find((a) => a.slug === slug)
      if (!fallback) return null
      return staticFallback().find((a) => a.slug === slug) ?? null
    }
    return dbToPublic(row)
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    const fallback = STATIC_ARTICLES.find((a) => a.slug === slug)
    if (!fallback) return null
    return staticFallback().find((a) => a.slug === slug) ?? null
  }
}
