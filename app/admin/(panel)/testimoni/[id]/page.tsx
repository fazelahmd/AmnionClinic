import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPrisma } from '@/lib/db'
import { TestimonialForm, type TestimonialFormInitial } from '../TestimonialForm'

export const metadata: Metadata = {
  title: 'Edit Testimoni · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  params: { id: string }
}

async function loadTestimonial(id: string): Promise<TestimonialFormInitial | null> {
  try {
    const prisma = getPrisma()
    const t = await prisma.testimonial.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        role: true,
        content: true,
        rating: true,
        avatarUrl: true,
        avatarInitials: true,
        isPublished: true,
        displayOrder: true,
      },
    })
    if (!t) return null
    return {
      id: t.id,
      name: t.name,
      role: t.role ?? '',
      content: t.content,
      rating: t.rating,
      avatarUrl: t.avatarUrl,
      avatarInitials: t.avatarInitials ?? '',
      isPublished: t.isPublished,
      displayOrder: t.displayOrder,
    }
  } catch {
    return null
  }
}

export default async function AdminTestimoniEditPage({ params }: PageProps) {
  const t = await loadTestimonial(params.id)
  if (!t) notFound()
  return <TestimonialForm mode="edit" initial={t} />
}
