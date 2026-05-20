import { NextResponse, type NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'

export const runtime = 'nodejs'

export const GET = withApiHandler(
  async (request: NextRequest) => {
    const payload = requireAdmin(request)

    try {
      const prisma = getPrisma()
      const user = await prisma.adminUser.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, name: true, lastLogin: true },
      })
      if (!user) {
        return NextResponse.json({ error: 'Sesi tidak valid.' }, { status: 401 })
      }
      return NextResponse.json({ data: user }, { status: 200 })
    } catch (error) {
      // DB unavailable → fall back ke data dari JWT supaya admin tetap bisa lihat sesi.
      if (error instanceof Error && error.message === 'DATABASE_URL is not configured') {
        return NextResponse.json(
          {
            data: {
              id: payload.sub,
              email: payload.email,
              name: payload.name,
              lastLogin: null,
            },
          },
          { status: 200 },
        )
      }
      throw error
    }
  },
  { fallbackError: 'Gagal memuat sesi.' },
)
