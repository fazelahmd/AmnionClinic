import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicServices } from '@/lib/revalidate'
import {
  SERVICE_SELECT,
  parseServicePayload,
  type ServicePayload,
} from '../_shared'

export const runtime = 'nodejs'

type RouteContext = { params: { slug: string } }

export const GET = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    const service = await prisma.service.findUnique({
      where: { slug: params.slug },
      select: SERVICE_SELECT,
    })
    if (!service) {
      return NextResponse.json({ error: 'Layanan tidak ditemukan.' }, { status: 404 })
    }
    return NextResponse.json({ data: service }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat layanan.' },
)

export const PATCH = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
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
      const updated = await prisma.service.update({
        where: { slug: params.slug },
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
      revalidatePublicServices(updated.slug)
      if (updated.slug !== params.slug) {
        revalidatePublicServices(params.slug)
      }
      return NextResponse.json(
        { data: updated, message: 'Layanan berhasil diperbarui.' },
        { status: 200 },
      )
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          return NextResponse.json(
            {
              error: 'Slug layanan sudah digunakan. Pilih slug lain.',
              errors: { slug: 'Slug sudah ada.' },
            },
            { status: 409 },
          )
        }
        if (error.code === 'P2025') {
          return NextResponse.json({ error: 'Layanan tidak ditemukan.' }, { status: 404 })
        }
      }
      throw error
    }
  },
  { fallbackError: 'Gagal memperbarui layanan.' },
)

export const DELETE = withApiHandler<RouteContext['params']>(
  async (request: NextRequest, { params }: RouteContext) => {
    requireAdmin(request)
    const prisma = getPrisma()
    try {
      await prisma.service.delete({ where: { slug: params.slug } })
      revalidatePublicServices(params.slug)
      return NextResponse.json({ message: 'Layanan berhasil dihapus.' })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return NextResponse.json({ error: 'Layanan tidak ditemukan.' }, { status: 404 })
      }
      throw error
    }
  },
  { fallbackError: 'Gagal menghapus layanan.' },
)
