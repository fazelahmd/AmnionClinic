import type { Metadata } from 'next'
import { DoctorForm, type DoctorFormInitial } from '../DoctorForm'

export const metadata: Metadata = {
  title: 'Tambah Dokter · Amnion Admin',
  robots: { index: false, follow: false },
}

const EMPTY: DoctorFormInitial = {
  slug: '',
  name: '',
  title: '',
  specialization: '',
  pilar: 'KEHAMILAN',
  specType: 'OBGYN',
  bio: '',
  photoUrl: null,
  isActive: true,
  displayOrder: 0,
  schedules: [],
}

export default function AdminDokterNewPage() {
  return <DoctorForm mode="create" initial={EMPTY} />
}
