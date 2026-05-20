import type { Metadata } from 'next'
import { PromoForm, type PromoFormInitial } from '../PromoForm'

export const metadata: Metadata = {
  title: 'Tambah Promo · Amnion Admin',
  robots: { index: false, follow: false },
}

const EMPTY: PromoFormInitial = {
  title: '',
  caption: '',
  photos: [],
  waMessage: '',
  ctaLabel: '',
  eventDate: null,
  isActive: true,
  displayOrder: 0,
}

export default function AdminPromoNewPage() {
  return <PromoForm mode="create" initial={EMPTY} />
}
