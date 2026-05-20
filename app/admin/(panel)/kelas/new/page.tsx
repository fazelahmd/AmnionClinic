import type { Metadata } from 'next'
import { ClassForm, type ClassFormInitial } from '../ClassForm'

export const metadata: Metadata = {
  title: 'Tambah Kelas · Amnion Admin',
  robots: { index: false, follow: false },
}

const EMPTY: ClassFormInitial = {
  title: '',
  description: '',
  scheduleDay: '',
  scheduleTime: '',
  price: 0,
  priceOld: null,
  quota: 0,
  isActive: true,
  nextSession: null,
  photoUrl: null,
}

export default function AdminKelasNewPage() {
  return <ClassForm mode="create" initial={EMPTY} />
}
