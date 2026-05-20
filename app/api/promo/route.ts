import { NextResponse, type NextRequest } from 'next/server'
import type { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicPromos } from '@/lib/revalidate'
import { sanitizeText } from '@/lib/sanitize'
import { PROMO_SELECT, parsePromoPayload, type PromoPayload } from './_shared'

export const runtime = 'nodejs'

export const GET = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)
    const { searchParams } = new URL(request.url)
    const q = sanitizeText(searchParams.get('q'), { maxLength: 80 })
    const activeRaw = sanitizeText(searchParams.get('active'), { maxLength: 8 }).toLowerCase()

    const where: Prisma.PromoWhereInput = {}
    if (activeRaw === 'true') where.isActive = true
    else if (activeRaw === 'false') where.isActive = false
    if (q.length >= 2) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { caption: { contains: q, mode: 'insensitive' } },
      ]
    }

    const prisma = getPrisma()
    const promos = await prisma.promo.findMany({
      where,
      orderBy: [{ isActive: 'desc' }, { displayOrder: 'asc' }, { createdAt: 'desc' }],
      select: PROMO_SELECT,
    })

    return NextResponse.json({ data: promos }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat daftar promo.' },
)

export const POST = withApiHandler(
  async (request: NextRequest) => {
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
    const created = await prisma.promo.create({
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

    if (created.isActive) revalidatePublicPromos()
    return NextResponse.json(
      { data: created, message: 'Promo berhasil ditambahkan.' },
      { status: 201 },
    )
  },
  {
    fallbackError: 'Gagal menyimpan promo.',
    onUnexpectedError: (error) => {
      console.error('[POST /api/promo] gagal menyimpan promo:', error)
    },
  },
)
