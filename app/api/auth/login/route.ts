import { NextResponse, type NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'
import {
  adminCookieOptions,
  expiresInSeconds,
  signAdminToken,
} from '@/lib/auth'

export const runtime = 'nodejs'

interface LoginPayload {
  email?: unknown
  password?: unknown
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export const POST = withApiHandler(
  async (request: NextRequest) => {
    let payload: LoginPayload
    try {
      payload = (await request.json()) as LoginPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const email = sanitizeText(payload.email, { maxLength: 160 }).toLowerCase()
    const password = typeof payload.password === 'string' ? payload.password : ''

    if (!isValidEmail(email) || password.length < 6) {
      return NextResponse.json(
        { error: 'Email atau kata sandi tidak valid.' },
        { status: 400 },
      )
    }

    const prisma = getPrisma()
    const user = await prisma.adminUser.findUnique({ where: { email } })

    if (!user) {
      return NextResponse.json(
        { error: 'Email atau kata sandi salah.' },
        { status: 401 },
      )
    }

    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) {
      return NextResponse.json(
        { error: 'Email atau kata sandi salah.' },
        { status: 401 },
      )
    }

    // Jangan gagalkan login hanya karena metadata audit gagal tersimpan.
    // Di serverless, write tambahan ini bisa sesekali kena transient DB error.
    void prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    }).catch((error) => {
      console.error('Failed to update admin lastLogin', error)
    })

    let token: string
    try {
      token = signAdminToken({
        sub: user.id,
        email: user.email,
        name: user.name,
      })
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('JWT_SECRET')) {
        return NextResponse.json(
          { error: 'JWT_SECRET belum dikonfigurasi.' },
          { status: 503 },
        )
      }
      throw error
    }

    const response = NextResponse.json(
      {
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        message: 'Login berhasil.',
      },
      { status: 200 },
    )

    response.cookies.set({
      ...adminCookieOptions(expiresInSeconds()),
      value: token,
    })

    return response
  },
  { fallbackError: 'Gagal masuk. Silakan coba lagi.' },
)
