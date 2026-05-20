import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicPromos } from '@/lib/revalidate'
import { PROMO_SELECT, parsePromoPayload, type PromoPayload } from '../_shared'

export const runtime = 'nodejs'

type RouteContext = { params: { id: string } }

export const GET = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    const promo = await prisma.promo.findUnique({
      where: { id: params.id },
      select: PROMO_SELECT,
    })
    if (!promo) {
      return NextResponse.json({ error: 'Promo tidak ditemukan.' }, { status: 404 })
    }
    return NextResponse.json({ data: promo }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat promo.' },
)

export const PATCH = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)

    let payload: PromoPayload
    try {
      payload = (await request.json()) as PromoPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const errors: Record<string, string> = {}
    const parsed = parsePromoPayload(payload, errors)
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Data promo tidak valid.', errors }, { status: 400 })
    }

    const prisma = getPrisma()
    try {
      const updated = await prisma.promo.update({
        where: { id: params.id },
        data: {
          title: parsed.title,
          caption: parsed.caption,
          photos: parsed.photos,
          waMessage: parsed.waMessage,
          ctaLabel: parsed.ctaLabel,
          eventDate: parsed.eventDate,
          isActive: parsed.isActive,
          displayOrder: parsed.displayOrder,
        },
        select: PROMO_SELECT,
      })
      revalidatePublicPromos()
      return NextResponse.json(
        { data: updated, message: 'Promo berhasil diperbarui.' },
        { status: 200 },
      )
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Promo tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal memperbarui promo.' },
)

export const DELETE = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    try {
      await prisma.promo.delete({ where: { id: params.id } })
      revalidatePublicPromos()
      return NextResponse.json({ message: 'Promo berhasil dihapus.' })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Promo tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menghapus promo.' },
)
