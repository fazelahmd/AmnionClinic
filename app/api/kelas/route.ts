import { NextResponse, type NextRequest } from 'next/server'
import type { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicClasses } from '@/lib/revalidate'
import { sanitizeText } from '@/lib/sanitize'
import { CLASS_SELECT, parseClassPayload, type ClassPayload } from './_shared'

export const runtime = 'nodejs'

export const GET = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)
    const { searchParams } = new URL(request.url)
    const q = sanitizeText(searchParams.get('q'), { maxLength: 80 })
    const activeRaw = sanitizeText(searchParams.get('active'), { maxLength: 8 }).toLowerCase()

    const where: Prisma.ClassWhereInput = {}
    if (activeRaw === 'true') where.isActive = true
    else if (activeRaw === 'false') where.isActive = false
    if (q.length >= 2) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ]
    }

    const prisma = getPrisma()
    const classes = await prisma.class.findMany({
      where,
      orderBy: [{ isActive: 'desc' }, { nextSession: 'asc' }, { updatedAt: 'desc' }],
      select: CLASS_SELECT,
    })

    return NextResponse.json({ data: classes }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat daftar kelas.' },
)

export const POST = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    let payload: ClassPayload
    try {
      payload = (await request.json()) as ClassPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const errors: Record<string, string> = {}
    const parsed = parseClassPayload(payload, errors)
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Data kelas tidak valid.', errors }, { status: 400 })
    }

    const prisma = getPrisma()
    const created = await prisma.class.create({
      data: {
        title: parsed.title,
        description: parsed.description,
        scheduleDay: parsed.scheduleDay,
        scheduleTime: parsed.scheduleTime,
        price: parsed.price,
        priceOld: parsed.priceOld,
        quota: parsed.quota,
        isActive: parsed.isActive,
        nextSession: parsed.nextSession,
        photoUrl: parsed.photoUrl,
      },
      select: CLASS_SELECT,
    })

    if (created.isActive) revalidatePublicClasses()
    return NextResponse.json(
      { data: created, message: 'Kelas berhasil ditambahkan.' },
      { status: 201 },
    )
  },
  { fallbackError: 'Gagal menyimpan kelas.' },
)
