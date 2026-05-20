import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPrisma } from '@/lib/db'
import { PromoForm, type PromoFormInitial } from '../PromoForm'

export const metadata: Metadata = {
  title: 'Edit Promo · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  params: { id: string }
}

function toDateInputValue(date: Date | null): string | null {
  if (!date) return null
  const yyyy = date.getUTCFullYear()
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(date.getUTCDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

async function loadPromo(id: string): Promise<PromoFormInitial | null> {
  try {
    const prisma = getPrisma()
    const p = await prisma.promo.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        caption: true,
        photos: true,
        waMessage: true,
        ctaLabel: true,
        eventDate: true,
        isActive: true,
        displayOrder: true,
      },
    })
    if (!p) return null
    return {
      id: p.id,
      title: p.title,
      caption: p.caption,
      photos: p.photos,
      waMessage: p.waMessage,
      ctaLabel: p.ctaLabel ?? '',
      eventDate: toDateInputValue(p.eventDate),
      isActive: p.isActive,
      displayOrder: p.displayOrder,
    }
  } catch {
    return null
  }
}

export default async function AdminPromoEditPage({ params }: PageProps) {
  const promo = await loadPromo(params.id)
  if (!promo) notFound()
  return <PromoForm mode="edit" initial={promo} />
}
