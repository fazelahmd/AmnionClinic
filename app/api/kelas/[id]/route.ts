import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicClasses } from '@/lib/revalidate'
import { CLASS_SELECT, parseClassPayload, type ClassPayload } from '../_shared'

export const runtime = 'nodejs'

type RouteContext = { params: { id: string } }

export const GET = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    const kelas = await prisma.class.findUnique({
      where: { id: params.id },
      select: {
        ...CLASS_SELECT,
        _count: { select: { registrations: true } },
      },
    })
    if (!kelas) {
      return NextResponse.json({ error: 'Kelas tidak ditemukan.' }, { status: 404 })
    }
    return NextResponse.json({ data: kelas }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat kelas.' },
)

export const PATCH = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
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
    try {
      const updated = await prisma.class.update({
        where: { id: params.id },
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
      revalidatePublicClasses()
      return NextResponse.json(
        { data: updated, message: 'Kelas berhasil diperbarui.' },
        { status: 200 },
      )
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Kelas tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal memperbarui kelas.' },
)

export const DELETE = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()

    const regs = await prisma.classRegistration.count({ where: { classId: params.id } })
    if (regs > 0) {
      return NextResponse.json(
        {
          error: `Kelas tidak dapat dihapus karena masih punya ${regs} pendaftar. Nonaktifkan kelas saja, atau hapus pendaftar terlebih dulu.`,
        },
        { status: 409 },
      )
    }

    try {
      await prisma.class.delete({ where: { id: params.id } })
      revalidatePublicClasses()
      return NextResponse.json({ message: 'Kelas berhasil dihapus.' })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Kelas tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menghapus kelas.' },
)
