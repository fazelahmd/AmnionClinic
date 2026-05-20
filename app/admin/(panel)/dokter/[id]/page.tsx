import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPrisma } from '@/lib/db'
import { DoctorForm, type DoctorFormInitial } from '../DoctorForm'

export const metadata: Metadata = {
  title: 'Edit Dokter · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  params: { id: string }
}

async function loadDoctor(id: string): Promise<DoctorFormInitial | null> {
  try {
    const prisma = getPrisma()
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        name: true,
        title: true,
        specialization: true,
        pilar: true,
        specType: true,
        bio: true,
        photoUrl: true,
        isActive: true,
        displayOrder: true,
        schedules: {
          select: {
            dayOfWeek: true,
            timeStart: true,
            timeEnd: true,
            isAvailable: true,
          },
          orderBy: { dayOfWeek: 'asc' },
        },
      },
    })
    if (!doctor) return null
    return doctor
  } catch {
    return null
  }
}

export default async function AdminDokterEditPage({ params }: PageProps) {
  const doctor = await loadDoctor(params.id)
  if (!doctor) notFound()
  return <DoctorForm mode="edit" initial={doctor} />
}
