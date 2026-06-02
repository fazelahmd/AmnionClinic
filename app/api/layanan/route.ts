import { NextResponse, type NextRequest } from 'next/server'
import { Pilar, Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicServices } from '@/lib/revalidate'
import { sanitizeText } from '@/lib/sanitize'
import {
  SERVICE_SELECT,
  VALID_PILAR,
  parseServicePayload,
  type ServicePayload,
} from './_shared'

export const runtime = 'nodejs'

export const GET = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)
    const { searchParams } = new URL(request.url)
    const pilarRaw = sanitizeText(searchParams.get('pilar'), { maxLength: 32 }).toUpperCase()
    const q = sanitizeText(searchParams.get('q'), { maxLength: 80 })

    const where: Prisma.ServiceWhereInput = {}
    if (VALID_PILAR.has(pilarRaw)) {
      where.pilar = pilarRaw as Pilar
    }
    if (q.length >= 2) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ]
    }

    const prisma = getPrisma()
    const services = await prisma.service.findMany({
      where,
      orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
      select: SERVICE_SELECT,
    })

    return NextResponse.json({ data: services }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat daftar layanan.' },
)

export const POST = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    let payload: ServicePayload
    try {
      payload = (await request.json()) as ServicePayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const errors: Record<string, string> = {}
    const parsed = parseServicePayload(payload, errors)
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Data layanan tidak valid.', errors }, { status: 400 })
    }

    const prisma = getPrisma()
    try {
      const created = await prisma.service.create({
        data: {
          slug: parsed.slug,
          pilar: parsed.pilar,
          title: parsed.title,
          description: parsed.description,
          content: parsed.content,
          iconName: parsed.iconName,
          heroImageUrl: parsed.heroImageUrl,
          heroImageAlt: parsed.heroImageAlt,
          facilityImageUrl: parsed.facilityImageUrl,
          facilityImageAlt: parsed.facilityImageAlt,
          isActive: parsed.isActive,
          displayOrder: parsed.displayOrder,
        },
        select: SERVICE_SELECT,
      })
      if (created.isActive) revalidatePublicServices(created.slug)
      return NextResponse.json(
        { data: created, message: 'Layanan berhasil ditambahkan.' },
        { status: 201 },
      )
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return NextResponse.json(
          { error: 'Slug layanan sudah digunakan. Pilih slug lain.', errors: { slug: 'Slug sudah ada.' } },
          { status: 409 },
        )
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menyimpan layanan.' },
)
