import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPrisma } from '@/lib/db'
import { getPublicContent } from '@/lib/queries/public-content'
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
        heroImageUrl: true,
        heroImageAlt: true,
        facilityImageUrl: true,
        facilityImageAlt: true,
        isActive: true,
        displayOrder: true,
      },
    })
    if (!s) return null
    const publicContent = await getPublicContent()
    const serviceContent =
      s.slug in publicContent.services
        ? publicContent.services[s.slug as keyof typeof publicContent.services]
        : null

    return {
      slug: s.slug,
      originalSlug: s.slug,
      pilar: s.pilar,
      title: s.title,
      description: s.description,
      content: s.content,
      iconName: s.iconName ?? '',
      heroImageUrl: s.heroImageUrl ?? serviceContent?.hero.backgroundSrc ?? '',
      heroImageAlt: s.heroImageAlt ?? serviceContent?.hero.backgroundAlt ?? '',
      facilityImageUrl: s.facilityImageUrl ?? serviceContent?.facility.imageSrc ?? '',
      facilityImageAlt: s.facilityImageAlt ?? serviceContent?.facility.imageAlt ?? '',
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
