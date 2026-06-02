import type { Metadata } from 'next'
import { Pilar } from '@prisma/client'
import { ServiceForm, type ServiceFormInitial } from '../ServiceForm'

export const metadata: Metadata = {
  title: 'Tambah Layanan · Amnion Admin',
  robots: { index: false, follow: false },
}

const EMPTY: ServiceFormInitial = {
  slug: '',
  pilar: Pilar.KEHAMILAN,
  title: '',
  description: '',
  content: '',
  iconName: '',
  heroImageUrl: '',
  heroImageAlt: '',
  facilityImageUrl: '',
  facilityImageAlt: '',
  isActive: true,
  displayOrder: 0,
}

export default function AdminLayananNewPage() {
  return <ServiceForm mode="create" initial={EMPTY} />
}
