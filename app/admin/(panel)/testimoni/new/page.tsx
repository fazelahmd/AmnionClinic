import type { Metadata } from 'next'
import { TestimonialForm, type TestimonialFormInitial } from '../TestimonialForm'

export const metadata: Metadata = {
  title: 'Tambah Testimoni · Amnion Admin',
  robots: { index: false, follow: false },
}

const EMPTY: TestimonialFormInitial = {
  name: '',
  role: '',
  content: '',
  rating: 5,
  avatarUrl: null,
  avatarInitials: '',
  isPublished: false,
  displayOrder: 0,
}

export default function AdminTestimoniNewPage() {
  return <TestimonialForm mode="create" initial={EMPTY} />
}
