import type { Metadata } from 'next'
import { getPublicAbout } from '@/lib/queries/public-about'
import { TentangForm } from './TentangForm'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'

export const metadata: Metadata = {
  title: 'Tentang Klinik · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default async function AdminTentangPage() {
  const initial = await getPublicAbout()
  return (
    <>
      <div className={dashStyles.dbWarning} role="status" style={{ background: 'var(--rose-ss)', color: 'var(--rose-d)', border: '1px solid var(--rose-l)' }}>
        Halaman ini mengontrol konten publik di <code>/tentang-klinik</code>. Perubahan akan tampil setelah disimpan.
      </div>
      <TentangForm initial={initial} />
    </>
  )
}
