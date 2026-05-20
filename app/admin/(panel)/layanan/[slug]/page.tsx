import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPrisma } from '@/lib/db'
import { ServiceForm, type ServiceFormInitial } from '../ServiceForm'

export const metadata: Metadata = {
  title: 'Edit Layanan · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  params: { slug: string }
}

async function loadService(slug: string): Promise<ServiceFormInitial | null> {
  try {
    const prisma = getPrisma()
    const s = await prisma.service.findUnique({
      where: { slug },
      select: {
        slug: true,
        pilar: true,
        title: true,
        description: true,
        content: true,
        iconName: true,
        isActive: true,
        displayOrder: true,
      },
    })
    if (!s) return null
    return {
      slug: s.slug,
      originalSlug: s.slug,
      pilar: s.pilar,
      title: s.title,
      description: s.description,
      content: s.content,
      iconName: s.iconName ?? '',
      isActive: s.isActive,
      displayOrder: s.displayOrder,
    }
  } catch {
    return null
  }
}

export default async function AdminLayananEditPage({ params }: PageProps) {
  const service = await loadService(params.slug)
  if (!service) notFound()
  return <ServiceForm mode="edit" initial={service} />
}
