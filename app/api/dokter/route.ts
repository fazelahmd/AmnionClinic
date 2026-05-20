import { NextResponse, type NextRequest } from 'next/server'
import { Pilar, Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicDoctors } from '@/lib/revalidate'
import { sanitizeText } from '@/lib/sanitize'
import {
  DOCTOR_SELECT,
  VALID_PILAR,
  parseDoctorPayload,
  type DoctorPayload,
} from './_shared'

export const runtime = 'nodejs'

export const GET = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)
    const { searchParams } = new URL(request.url)
    const q = sanitizeText(searchParams.get('q'), { maxLength: 80 })
    const pilarRaw = sanitizeText(searchParams.get('pilar'), { maxLength: 32 }).toUpperCase()

    const where: Prisma.DoctorWhereInput = {}
    if (VALID_PILAR.has(pilarRaw)) {
      where.pilar = pilarRaw as Pilar
    }
    if (q.length >= 2) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { specialization: { contains: q, mode: 'insensitive' } },
        { title: { contains: q, mode: 'insensitive' } },
      ]
    }

    const prisma = getPrisma()
    const doctors = await prisma.doctor.findMany({
      where,
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      select: DOCTOR_SELECT,
    })

    return NextResponse.json({ data: doctors }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat daftar dokter.' },
)

export const POST = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    let payload: DoctorPayload
    try {
      payload = (await request.json()) as DoctorPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const errors: Record<string, string> = {}
    const parsed = parseDoctorPayload(payload, errors)
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Data dokter tidak valid.', errors }, { status: 400 })
    }

    const prisma = getPrisma()
    try {
      const created = await prisma.doctor.create({
        data: {
          slug: parsed.slug,
          name: parsed.name,
          title: parsed.title,
          specialization: parsed.specialization,
          pilar: parsed.pilar,
          specType: parsed.specType,
          bio: parsed.bio,
          photoUrl: parsed.photoUrl,
          isActive: parsed.isActive,
          displayOrder: parsed.displayOrder,
          schedules: { create: parsed.schedules },
        },
        select: DOCTOR_SELECT,
      })
      if (created.isActive) revalidatePublicDoctors(created.slug)
      return NextResponse.json(
        { data: created, message: 'Dokter berhasil ditambahkan.' },
        { status: 201 },
      )
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return NextResponse.json(
          { error: 'Slug dokter sudah digunakan. Pilih slug lain.', errors: { slug: 'Slug sudah ada.' } },
          { status: 409 },
        )
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menyimpan dokter.' },
)
