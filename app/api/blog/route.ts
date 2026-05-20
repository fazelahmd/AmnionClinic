import { NextResponse, type NextRequest } from 'next/server'
import { ArticleCategory, Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicArticles } from '@/lib/revalidate'
import { sanitizeText } from '@/lib/sanitize'
import {
  ARTICLE_SELECT,
  VALID_CATEGORY,
  parseArticlePayload,
  resolvePublishedAt,
  type ArticlePayload,
} from './_shared'

export const runtime = 'nodejs'

export const GET = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)
    const { searchParams } = new URL(request.url)
    const q = sanitizeText(searchParams.get('q'), { maxLength: 80 })
    const categoryRaw = sanitizeText(searchParams.get('category'), { maxLength: 32 }).toUpperCase()
    const publishedRaw = sanitizeText(searchParams.get('published'), { maxLength: 8 }).toLowerCase()

    const where: Prisma.ArticleWhereInput = {}
    if (VALID_CATEGORY.has(categoryRaw)) {
      where.category = categoryRaw as ArticleCategory
    }
    if (publishedRaw === 'true') where.isPublished = true
    else if (publishedRaw === 'false') where.isPublished = false
    if (q.length >= 2) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { excerpt: { contains: q, mode: 'insensitive' } },
      ]
    }

    const prisma = getPrisma()
    const articles = await prisma.article.findMany({
      where,
      orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverUrl: true,
        category: true,
        isPublished: true,
        publishedAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ data: articles }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat daftar artikel.' },
)

export const POST = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    let payload: ArticlePayload
    try {
      payload = (await request.json()) as ArticlePayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const errors: Record<string, string> = {}
    const parsed = parseArticlePayload(payload, errors)
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Data artikel tidak valid.', errors }, { status: 400 })
    }

    const publishedAt = resolvePublishedAt(parsed, null)

    const prisma = getPrisma()
    try {
      const created = await prisma.article.create({
        data: {
          slug: parsed.slug,
          title: parsed.title,
          excerpt: parsed.excerpt,
          content: parsed.content,
          coverUrl: parsed.coverUrl,
          category: parsed.category,
          isPublished: parsed.isPublished,
          publishedAt,
        },
        select: ARTICLE_SELECT,
      })
      if (created.isPublished) revalidatePublicArticles(created.slug)
      return NextResponse.json(
        { data: created, message: 'Artikel berhasil ditambahkan.' },
        { status: 201 },
      )
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return NextResponse.json(
          { error: 'Slug artikel sudah digunakan. Pilih slug lain.', errors: { slug: 'Slug sudah ada.' } },
          { status: 409 },
        )
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menyimpan artikel.' },
)
