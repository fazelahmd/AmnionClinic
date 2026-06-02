import { NextResponse, type NextRequest } from 'next/server'
import { BookingStatus, Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { sanitizePhone, sanitizeText } from '@/lib/sanitize'

export const runtime = 'nodejs'

const VALID_STATUS = new Set<string>(Object.values(BookingStatus))
const DEFAULT_LIMIT = 50
const MAX_LIMIT = 200

export const GET = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    const { searchParams } = new URL(request.url)
    const statusRaw = searchParams.get('status') ?? ''
    const q = sanitizeText(searchParams.get('q'), { maxLength: 80 })
    const limitParam = Number(searchParams.get('limit') ?? DEFAULT_LIMIT)
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(1, Math.trunc(limitParam)), MAX_LIMIT)
      : DEFAULT_LIMIT

    const statuses = statusRaw
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter((s) => VALID_STATUS.has(s)) as BookingStatus[]

    const where: Prisma.BookingWhereInput = {}
    if (statuses.length > 0) {
      where.status = { in: statuses }
    }
    if (q.length >= 2) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q } },
        { service: { contains: q, mode: 'insensitive' } },
      ]
    }

    const prisma = getPrisma()
    const [items, total, pendingTotal] = await Promise.all([
      prisma.booking.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          service: true,
          doctorId: true,
          preferredDate: true,
          preferredTime: true,
          status: true,
          adminNotes: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.booking.count({ where }),
      prisma.booking.count({ where: { status: 'PENDING' } }),
    ])

    return NextResponse.json(
      {
        data: items,
        meta: { total, limit, pendingTotal },
      },
      { status: 200 },
    )
  },
  { fallbackError: 'Gagal memuat daftar booking.' },
)

interface BookingPayload {
  name?: unknown
  phone?: unknown
  email?: unknown
  service?: unknown
  doctorId?: unknown
  preferredDate?: unknown
  preferredTime?: unknown
  notes?: unknown
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function parsePreferredDate(value: string) {
  if (!value) return undefined
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('Tanggal preferensi tidak valid.')
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime())) {
    throw new Error('Tanggal preferensi tidak valid.')
  }

  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  if (date < today) {
    throw new Error('Tanggal preferensi tidak boleh di masa lalu.')
  }

  return date
}

export const POST = withApiHandler(
  async (request: NextRequest) => {
    let payload: BookingPayload
    try {
      payload = (await request.json()) as BookingPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const name = sanitizeText(payload.name, { maxLength: 120 })
    const phone = sanitizePhone(payload.phone)
    const email = sanitizeText(payload.email, { maxLength: 160 }).toLowerCase()
    const service = sanitizeText(payload.service, { maxLength: 120 })
    const doctorId = sanitizeText(payload.doctorId, { maxLength: 120 })
    const preferredDateRaw = sanitizeText(payload.preferredDate, { maxLength: 10 })
    const preferredTime = sanitizeText(payload.preferredTime, { maxLength: 40 })
    const notes = sanitizeText(payload.notes, { maxLength: 1500, multiline: true })

    const errors: Record<string, string> = {}

    if (name.length < 2) errors.name = 'Nama lengkap minimal 2 karakter.'
    if (!/^(\+?62|0)8\d{8,12}$/.test(phone)) errors.phone = 'Nomor WhatsApp tidak valid.'
    if (email && !isValidEmail(email)) errors.email = 'Email tidak valid.'
    if (!service) errors.service = 'Pilih salah satu layanan.'

    let preferredDate: Date | undefined
    try {
      preferredDate = parsePreferredDate(preferredDateRaw)
    } catch (error) {
      errors.preferredDate = error instanceof Error ? error.message : 'Tanggal preferensi tidak valid.'
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Data booking tidak valid.', errors }, { status: 400 })
    }

    const prisma = getPrisma()
    let resolvedDoctorId: string | null = null
    if (doctorId) {
      const doctor = await prisma.doctor.findFirst({
        where: {
          isActive: true,
          OR: [{ id: doctorId }, { slug: doctorId }],
        },
        select: { id: true },
      })

      if (!doctor) {
        return NextResponse.json(
          {
            error: 'Data booking tidak valid.',
            errors: { doctorId: 'Dokter tidak ditemukan.' },
          },
          { status: 400 },
        )
      }

      resolvedDoctorId = doctor.id
    }

    const booking = await prisma.booking.create({
      data: {
        name,
        phone,
        email: email || null,
        service,
        doctorId: resolvedDoctorId,
        preferredDate,
        preferredTime: preferredTime || null,
        notes: notes || null,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    })

    return NextResponse.json(
      {
        data: {
          bookingId: booking.id,
          status: booking.status,
          createdAt: booking.createdAt,
        },
        message: 'Booking berhasil diterima.',
      },
      { status: 201 },
    )
  },
  {
    fallbackError: 'Gagal menyimpan booking. Silakan coba lagi atau gunakan WhatsApp.',
    dbUnavailableError: 'Database belum dikonfigurasi. Silakan gunakan WhatsApp sebagai fallback.',
  },
)
