import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPrisma } from '@/lib/db'
import { ClassForm, type ClassFormInitial } from '../ClassForm'

export const metadata: Metadata = {
  title: 'Edit Kelas · Amnion Admin',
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

async function loadClass(id: string): Promise<ClassFormInitial | null> {
  try {
    const prisma = getPrisma()
    const kelas = await prisma.class.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        scheduleDay: true,
        scheduleTime: true,
        price: true,
        priceOld: true,
        quota: true,
        isActive: true,
        nextSession: true,
        photoUrl: true,
      },
    })
    if (!kelas) return null
    return {
      id: kelas.id,
      title: kelas.title,
      description: kelas.description,
      scheduleDay: kelas.scheduleDay,
      scheduleTime: kelas.scheduleTime,
      price: kelas.price,
      priceOld: kelas.priceOld,
      quota: kelas.quota,
      isActive: kelas.isActive,
      nextSession: toDateInputValue(kelas.nextSession),
      photoUrl: kelas.photoUrl,
    }
  } catch {
    return null
  }
}

export default async function AdminKelasEditPage({ params }: PageProps) {
  const kelas = await loadClass(params.id)
  if (!kelas) notFound()
  return <ClassForm mode="edit" initial={kelas} />
}
