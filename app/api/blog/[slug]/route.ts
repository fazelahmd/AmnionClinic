import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicArticles } from '@/lib/revalidate'
import {
  ARTICLE_SELECT,
  parseArticlePayload,
  resolvePublishedAt,
  type ArticlePayload,
} from '../_shared'

export const runtime = 'nodejs'

type RouteContext = { params: { slug: string } }

export const GET = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    const article = await prisma.article.findUnique({
      where: { slug: params.slug },
      select: ARTICLE_SELECT,
    })
    if (!article) {
      return NextResponse.json({ error: 'Artikel tidak ditemukan.' }, { status: 404 })
    }
    return NextResponse.json({ data: article }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat artikel.' },
)

export const PATCH = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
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

    const prisma = getPrisma()
    try {
      const existing = await prisma.article.findUnique({
        where: { slug: params.slug },
        select: { publishedAt: true },
      })
      if (!existing) {
        return NextResponse.json({ error: 'Artikel tidak ditemukan.' }, { status: 404 })
      }

      const publishedAt = resolvePublishedAt(parsed, existing.publishedAt)

      const updated = await prisma.article.update({
        where: { slug: params.slug },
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

      revalidatePublicArticles(updated.slug)
      if (updated.slug !== params.slug) {
        // Slug berganti — invalidate juga URL lama agar visitor bookmark dapat 404 instan.
        revalidatePublicArticles(params.slug)
      }

      return NextResponse.json(
        { data: updated, message: 'Artikel berhasil diperbarui.' },
        { status: 200 },
      )
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          return NextResponse.json(
            {
              error: 'Slug artikel sudah digunakan. Pilih slug lain.',
              errors: { slug: 'Slug sudah ada.' },
            },
            { status: 409 },
          )
        }
        if (error.code === 'P2025') {
          return NextResponse.json({ error: 'Artikel tidak ditemukan.' }, { status: 404 })
        }
      }
      throw error
    }
  },
  { fallbackError: 'Gagal memperbarui artikel.' },
)

export const DELETE = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    try {
      await prisma.article.delete({ where: { slug: params.slug } })
      revalidatePublicArticles(params.slug)
      return NextResponse.json({ message: 'Artikel berhasil dihapus.' })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Artikel tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menghapus artikel.' },
)
