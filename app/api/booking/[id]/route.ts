import { NextResponse, type NextRequest } from 'next/server'
import { BookingStatus, Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'

export const runtime = 'nodejs'

const VALID_STATUS = new Set<string>(Object.values(BookingStatus))

type RouteContext = { params: { id: string } }

const BOOKING_SELECT = {
  id: true,
  name: true,
  phone: true,
  email: true,
  service: true,
  doctorId: true,
  preferredDate: true,
  preferredTime: true,
  notes: true,
  status: true,
  adminNotes: true,
  createdAt: true,
  updatedAt: true,
} as const

export const GET = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      select: BOOKING_SELECT,
    })
    if (!booking) {
      return NextResponse.json({ error: 'Booking tidak ditemukan.' }, { status: 404 })
    }

    let doctor: { id: string; name: string; title: string } | null = null
    if (booking.doctorId) {
      doctor = await prisma.doctor.findFirst({
        where: {
          OR: [{ id: booking.doctorId }, { slug: booking.doctorId }],
        },
        select: { id: true, name: true, title: true },
      })
    }

    return NextResponse.json({ data: { ...booking, doctor } }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat booking.' },
)

interface PatchPayload {
  status?: unknown
  adminNotes?: unknown
}

export const PATCH = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)

    let body: PatchPayload
    try {
      body = (await request.json()) as PatchPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const data: Prisma.BookingUpdateInput = {}

    if (body.status !== undefined) {
      const statusRaw =
        typeof body.status === 'string' ? body.status.trim().toUpperCase() : ''
      if (!VALID_STATUS.has(statusRaw)) {
        return NextResponse.json({ error: 'Status tidak valid.' }, { status: 400 })
      }
      data.status = statusRaw as BookingStatus
    }

    if (body.adminNotes !== undefined) {
      const notes = sanitizeText(body.adminNotes, {
        maxLength: 2000,
        multiline: true,
      })
      data.adminNotes = notes || null
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: 'Tidak ada perubahan yang dikirim.' },
        { status: 400 },
      )
    }

    const prisma = getPrisma()
    try {
      const updated = await prisma.booking.update({
        where: { id: params.id },
        data,
        select: BOOKING_SELECT,
      })
      return NextResponse.json({
        data: updated,
        message: 'Booking berhasil diperbarui.',
      })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Booking tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal memperbarui booking.' },
)
