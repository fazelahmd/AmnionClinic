import 'server-only'
import { revalidatePath } from 'next/cache'

/**
 * Helper revalidate ISR untuk public pages. Dipanggil dari mutation API route
 * (POST/PATCH/DELETE) agar perubahan admin langsung tampil di publik tanpa
 * menunggu fallback `revalidate = 300` di halaman.
 *
 * Jika `slug` diberikan, halaman detail untuk slug tersebut juga di-revalidate.
 */

export function revalidatePublicDoctors(slug?: string) {
  revalidatePath('/')
  revalidatePath('/dokter')
  if (slug) revalidatePath(`/dokter/${slug}`)
}

export function revalidatePublicClasses() {
  revalidatePath('/')
  revalidatePath('/kelas')
}

export function revalidatePublicArticles(slug?: string) {
  revalidatePath('/blog')
  if (slug) revalidatePath(`/blog/${slug}`)
}

export function revalidatePublicPromos() {
  revalidatePath('/')
}

export function revalidatePublicTestimonials() {
  revalidatePath('/')
}

export function revalidatePublicServices(slug?: string) {
  revalidatePath('/')
  revalidatePath('/layanan')
  if (slug) revalidatePath(`/layanan/${slug}`)
}

export function revalidatePublicAbout() {
  revalidatePath('/tentang-klinik')
}

/**
 * Settings dipakai di `(public)/layout.tsx` (TopBar/Navbar/Footer) dan
 * `not-found.tsx`. Cara terbersih untuk invalidate semua: revalidate root
 * layout. Admin sudah dynamic, jadi tidak ada cache yang ke-bust di sana.
 */
export function revalidatePublicSettings() {
  revalidatePath('/', 'layout')
}

export function revalidatePublicContent() {
  revalidatePath('/', 'layout')
  revalidatePath('/')
  revalidatePath('/layanan')
  revalidatePath('/layanan/kehamilan')
  revalidatePath('/layanan/anak')
  revalidatePath('/layanan/beauty')
  revalidatePath('/kelas')
  revalidatePath('/dokter')
  revalidatePath('/blog')
  revalidatePath('/booking')
  revalidatePath('/kontak')
  revalidatePath('/tentang-klinik')
}
