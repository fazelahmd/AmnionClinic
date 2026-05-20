import { ArticleCategory } from '@prisma/client'
import { sanitizeHtml, sanitizeText } from '@/lib/sanitize'
import { slugify } from '@/lib/utils'

export const VALID_CATEGORY = new Set<string>(Object.values(ArticleCategory))

export const ARTICLE_SELECT = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  content: true,
  coverUrl: true,
  category: true,
  isPublished: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
} as const

export interface ArticlePayload {
  slug?: unknown
  title?: unknown
  excerpt?: unknown
  content?: unknown
  coverUrl?: unknown
  category?: unknown
  isPublished?: unknown
  publishedAt?: unknown
}

export interface ParsedArticle {
  slug: string
  title: string
  excerpt: string
  content: string
  coverUrl: string | null
  category: ArticleCategory
  isPublished: boolean
  /** null = don't change; Date = set/override */
  publishedAt: Date | null
}

function parsePublishedAt(value: unknown): { date: Date | null; error?: string } {
  if (value === undefined || value === null || value === '') return { date: null }
  if (typeof value !== 'string') return { date: null, error: 'Tanggal publikasi tidak valid.' }
  const raw = value.trim()
  if (!raw) return { date: null }

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw)
  const parsed = new Date(dateOnly ? `${raw}T00:00:00.000Z` : raw)
  if (Number.isNaN(parsed.getTime())) {
    return { date: null, error: 'Tanggal publikasi tidak valid.' }
  }
  return { date: parsed }
}

export function parseArticlePayload(
  payload: ArticlePayload,
  errors: Record<string, string>,
): ParsedArticle {
  const title = sanitizeText(payload.title, { maxLength: 180 })
  const excerpt = sanitizeText(payload.excerpt, { maxLength: 400, multiline: true })
  const content = sanitizeHtml(payload.content, { maxLength: 50_000 })
  const coverUrlRaw = sanitizeText(payload.coverUrl, { maxLength: 600 })
  const slugRaw = sanitizeText(payload.slug, { maxLength: 160 })
  const slug = slugRaw ? slugify(slugRaw) : slugify(title)
  const categoryRaw = sanitizeText(payload.category, { maxLength: 32 }).toUpperCase()

  if (title.length < 4) errors.title = 'Judul minimal 4 karakter.'
  if (excerpt.length < 10) errors.excerpt = 'Ringkasan minimal 10 karakter.'
  // strip tags + trim → content might be empty even if user wrote text inside disallowed tags
  if (content.length < 20) errors.content = 'Konten artikel terlalu pendek (minimal 20 karakter).'
  if (!slug) errors.slug = 'Slug tidak valid.'
  if (!VALID_CATEGORY.has(categoryRaw)) errors.category = 'Kategori tidak valid.'

  const isPublished = payload.isPublished === undefined ? false : Boolean(payload.isPublished)

  const { date: explicitPublishedAt, error: publishedAtError } = parsePublishedAt(payload.publishedAt)
  if (publishedAtError) errors.publishedAt = publishedAtError

  return {
    slug,
    title,
    excerpt,
    content,
    coverUrl: coverUrlRaw || null,
    category: (VALID_CATEGORY.has(categoryRaw) ? categoryRaw : ArticleCategory.PARENTING) as ArticleCategory,
    isPublished,
    publishedAt: explicitPublishedAt,
  }
}

/**
 * Tentukan nilai publishedAt yang disimpan ke DB.
 * - Jika user set tanggal eksplisit → pakai itu.
 * - Jika publish dan belum punya publishedAt → set sekarang.
 * - Jika unpublish → biarkan kosong (null) supaya bisa dipublish ulang nanti dengan tanggal baru.
 */
export function resolvePublishedAt(
  parsed: ParsedArticle,
  existingPublishedAt: Date | null | undefined,
): Date | null {
  if (parsed.publishedAt) return parsed.publishedAt
  if (parsed.isPublished) {
    return existingPublishedAt ?? new Date()
  }
  return null
}
