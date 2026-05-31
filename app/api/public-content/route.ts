import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicContent } from '@/lib/revalidate'
import { sanitizePublicContent } from '@/lib/public-content/content'
import { PUBLIC_CONTENT_KEY } from '@/lib/public-content/defaults'

export const runtime = 'nodejs'

interface PublicContentPayload {
  value?: unknown
}

export const PATCH = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    let payload: PublicContentPayload
    try {
      payload = (await request.json()) as PublicContentPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const parsed = sanitizePublicContent(payload.value)
    const prisma = getPrisma()

    await prisma.publicContent.upsert({
      where: { key: PUBLIC_CONTENT_KEY },
      update: {
        value: parsed as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: PUBLIC_CONTENT_KEY,
        value: parsed as unknown as Prisma.InputJsonValue,
      },
    })

    revalidatePublicContent()
    return NextResponse.json(
      { data: parsed, message: 'Konten publik berhasil disimpan.' },
      { status: 200 },
    )
  },
  {
    fallbackError: 'Gagal menyimpan konten publik.',
    onUnexpectedError: (error) => {
      console.error('[PATCH /api/public-content] gagal:', error)
    },
  },
)
