import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { HouseSimple, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import { Button } from '@/components/ui/Button'
import { getPublicSettings } from '@/lib/queries/public-settings'
import { whatsappUrl } from '@/lib/utils'
import styles from '@/styles/components/NotFound.module.css'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan',
  description: 'Tautan yang Anda tuju tidak tersedia. Kembali ke beranda atau hubungi Amnion Clinic langsung.',
  robots: { index: false, follow: false },
}

const QUICK_LINKS = [
  { href: '/layanan', label: 'Layanan' },
  { href: '/dokter', label: 'Dokter' },
  { href: '/kelas', label: 'Kelas' },
  { href: '/blog', label: 'Blog' },
  { href: '/kontak', label: 'Kontak' },
] as const

export default async function NotFound() {
  const settings = await getPublicSettings()
  const waUrl = whatsappUrl(
    settings.whatsappNumber,
    'Halo Amnion Clinic, saya ingin bertanya tentang layanan klinik.',
  )

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <Link href="/" aria-label="Kembali ke Beranda">
          <Image
            src="/images/amnion-logo.webp"
            alt="Amnion Clinic"
            width={240}
            height={60}
            className={styles.logo}
            priority
          />
        </Link>

        <div>
          <p className={styles.code}>404</p>
          <div className={styles.divider} />
        </div>

        <h1 className={styles.title}>Halaman tidak ditemukan</h1>

        <p className={styles.desc}>
          Sepertinya tautan yang Anda tuju sudah berpindah atau tidak lagi tersedia.
          Mari kembali ke beranda — atau hubungi kami langsung jika butuh bantuan.
        </p>

        <div className={styles.actions}>
          <Button href="/" variant="primary" size="lg">
            <HouseSimple weight="regular" />
            Kembali ke Beranda
          </Button>
          <Button href={waUrl} variant="whatsapp" size="lg" target="_blank" rel="noopener noreferrer">
            <WhatsappLogo weight="regular" />
            Hubungi via WhatsApp
          </Button>
        </div>

        <div className={styles.linksFooter}>
          <p className={styles.linksLabel}>Atau jelajahi</p>
          <nav className={styles.linksRow}>
            {QUICK_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={styles.link}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </main>
  )
}
