import { NextResponse, type NextRequest } from 'next/server'
import type { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicTestimonials } from '@/lib/revalidate'
import { sanitizeText } from '@/lib/sanitize'
import {
  TESTIMONIAL_SELECT,
  parseTestimonialPayload,
  type TestimonialPayload,
} from './_shared'

export const runtime = 'nodejs'

export const GET = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)
    const { searchParams } = new URL(request.url)
    const q = sanitizeText(searchParams.get('q'), { maxLength: 80 })
    const publishedRaw = sanitizeText(searchParams.get('published'), { maxLength: 8 }).toLowerCase()

    const where: Prisma.TestimonialWhereInput = {}
    if (publishedRaw === 'true') where.isPublished = true
    else if (publishedRaw === 'false') where.isPublished = false
    if (q.length >= 2) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { role: { contains: q, mode: 'insensitive' } },
        { content: { contains: q, mode: 'insensitive' } },
      ]
    }

    const prisma = getPrisma()
    const testimonials = await prisma.testimonial.findMany({
      where,
      orderBy: [{ isPublished: 'desc' }, { displayOrder: 'asc' }, { createdAt: 'desc' }],
      select: TESTIMONIAL_SELECT,
    })

    return NextResponse.json({ data: testimonials }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat daftar testimoni.' },
)

export const POST = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    let payload: TestimonialPayload
    try {
      payload = (await request.json()) as TestimonialPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const errors: Record<string, string> = {}
    const parsed = parseTestimonialPayload(payload, errors)
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Data testimoni tidak valid.', errors }, { status: 400 })
    }

    const prisma = getPrisma()
    const created = await prisma.testimonial.create({
      data: {
        name: parsed.name,
        role: parsed.role,
        content: parsed.content,
        rating: parsed.rating,
        avatarUrl: parsed.avatarUrl,
        avatarInitials: parsed.avatarInitials,
        isPublished: parsed.isPublished,
        displayOrder: parsed.displayOrder,
      },
      select: TESTIMONIAL_SELECT,
    })

    if (created.isPublished) revalidatePublicTestimonials()
    return NextResponse.json(
      { data: created, message: 'Testimoni berhasil ditambahkan.' },
      { status: 201 },
    )
  },
  { fallbackError: 'Gagal menyimpan testimoni.' },
)
