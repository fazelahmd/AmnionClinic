import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicTestimonials } from '@/lib/revalidate'
import {
  TESTIMONIAL_SELECT,
  parseTestimonialPayload,
  type TestimonialPayload,
} from '../_shared'

export const runtime = 'nodejs'

type RouteContext = { params: { id: string } }

export const GET = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    const testimonial = await prisma.testimonial.findUnique({
      where: { id: params.id },
      select: TESTIMONIAL_SELECT,
    })
    if (!testimonial) {
      return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 })
    }
    return NextResponse.json({ data: testimonial }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat testimoni.' },
)

export const PATCH = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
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
    try {
      const updated = await prisma.testimonial.update({
        where: { id: params.id },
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
      revalidatePublicTestimonials()
      return NextResponse.json(
        { data: updated, message: 'Testimoni berhasil diperbarui.' },
        { status: 200 },
      )
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal memperbarui testimoni.' },
)

export const DELETE = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    try {
      await prisma.testimonial.delete({ where: { id: params.id } })
      revalidatePublicTestimonials()
      return NextResponse.json({ message: 'Testimoni berhasil dihapus.' })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Testimoni tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menghapus testimoni.' },
)
