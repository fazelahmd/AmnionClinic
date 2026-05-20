import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { ApiError } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { sanitizePhone, sanitizeText } from '@/lib/sanitize'

export const runtime = 'nodejs'

interface RegisterPayload {
  name?: unknown
  phone?: unknown
  email?: unknown
}

type RouteContext = { params: { id: string } }

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export const POST = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    let payload: RegisterPayload
    try {
      payload = (await request.json()) as RegisterPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const name = sanitizeText(payload.name, { maxLength: 120 })
    const phone = sanitizePhone(payload.phone)
    const email = sanitizeText(payload.email, { maxLength: 160 }).toLowerCase()

    const errors: Record<string, string> = {}
    if (name.length < 2) errors.name = 'Nama lengkap minimal 2 karakter.'
    if (!/^(\+?62|0)8\d{8,12}$/.test(phone)) errors.phone = 'Nomor WhatsApp tidak valid.'
    if (email && !isValidEmail(email)) errors.email = 'Email tidak valid.'

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Data peserta tidak valid.', errors }, { status: 400 })
    }

    const prisma = getPrisma()

    try {
      const result = await prisma.$transaction(async (tx) => {
        const kelas = await tx.class.findUnique({
          where: { id: params.id },
          select: {
            id: true,
            title: true,
            isActive: true,
            quota: true,
            registeredCount: true,
          },
        })
        if (!kelas) {
          throw new ApiError(404, 'Kelas tidak ditemukan.')
        }
        if (!kelas.isActive) {
          throw new ApiError(409, 'Kelas sudah tidak menerima pendaftaran.')
        }
        // quota 0 = tanpa batas (LIVE / webinar terbuka)
        if (kelas.quota > 0 && kelas.registeredCount >= kelas.quota) {
          throw new ApiError(409, 'Maaf, kuota kelas sudah penuh.')
        }

        const registration = await tx.classRegistration.create({
          data: {
            classId: kelas.id,
            name,
            phone,
            email: email || null,
          },
          select: {
            id: true,
            registeredAt: true,
          },
        })

        await tx.class.update({
          where: { id: kelas.id },
          data: { registeredCount: { increment: 1 } },
        })

        return { kelas, registration }
      })

      return NextResponse.json(
        {
          data: {
            registrationId: result.registration.id,
            className: result.kelas.title,
            registeredAt: result.registration.registeredAt,
          },
          message: 'Pendaftaran kelas berhasil. Tim kami akan menghubungi Anda via WhatsApp.',
        },
        { status: 201 },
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
  {
    fallbackError: 'Gagal mendaftar kelas. Silakan coba lagi atau gunakan WhatsApp.',
    dbUnavailableError: 'Database belum dikonfigurasi. Silakan gunakan WhatsApp sebagai fallback.',
  },
)
