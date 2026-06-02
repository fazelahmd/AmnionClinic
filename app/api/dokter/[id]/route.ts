import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicDoctors } from '@/lib/revalidate'
import {
  DOCTOR_SELECT,
  parseDoctorPayload,
  type DoctorPayload,
} from '../_shared'

export const runtime = 'nodejs'

type RouteContext = { params: { id: string } }

async function resolveDoctorId(prisma: ReturnType<typeof getPrisma>, idOrSlug: string) {
  const doctor = await prisma.doctor.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    select: { id: true },
  })
  return doctor?.id ?? null
}

export const GET = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    const doctor = await prisma.doctor.findFirst({
      where: {
        OR: [{ id: params.id }, { slug: params.id }],
      },
      select: DOCTOR_SELECT,
    })
    if (!doctor) {
      return NextResponse.json({ error: 'Dokter tidak ditemukan.' }, { status: 404 })
    }
    return NextResponse.json({ data: doctor }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat dokter.' },
)

export const PATCH = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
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
      const doctorId = await resolveDoctorId(prisma, params.id)
      if (!doctorId) {
        return NextResponse.json({ error: 'Dokter tidak ditemukan.' }, { status: 404 })
      }

      const updated = await prisma.$transaction(async (tx) => {
        await tx.doctorSchedule.deleteMany({ where: { doctorId } })
        return tx.doctor.update({
          where: { id: doctorId },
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
      })

      revalidatePublicDoctors(updated.slug)
      return NextResponse.json(
        { data: updated, message: 'Dokter berhasil diperbarui.' },
        { status: 200 },
      )
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          return NextResponse.json(
            {
              error: 'Slug dokter sudah digunakan. Pilih slug lain.',
              errors: { slug: 'Slug sudah ada.' },
            },
            { status: 409 },
          )
        }
        if (error.code === 'P2025') {
          return NextResponse.json({ error: 'Dokter tidak ditemukan.' }, { status: 404 })
        }
      }
      throw error
    }
  },
  { fallbackError: 'Gagal memperbarui dokter.' },
)

export const DELETE = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    try {
      const doctorId = await resolveDoctorId(prisma, params.id)
      if (!doctorId) {
        return NextResponse.json({ error: 'Dokter tidak ditemukan.' }, { status: 404 })
      }

      const deleted = await prisma.doctor.delete({
        where: { id: doctorId },
        select: { slug: true },
      })
      revalidatePublicDoctors(deleted.slug)
      return NextResponse.json({ message: 'Dokter berhasil dihapus.' })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Dokter tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menghapus dokter.' },
)
