'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Clock, MapPin, CalendarCheck, List, X } from '@phosphor-icons/react/dist/ssr'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/Navbar.module.css'

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/tentang-klinik', label: 'Tentang' },
  { href: '/layanan', label: 'Layanan' },
  { href: '/dokter', label: 'Dokter' },
  { href: '/kelas', label: 'Kelas' },
  { href: '/blog', label: 'Blog' },
  { href: '/kontak', label: 'Kontak' },
] as const

interface TopBarProps {
  hoursWeekday: string
  hoursWeekend: string
  /** Lokasi singkat untuk topbar (mis. "Bintaro Sektor 9, Tangerang Selatan"). */
  locationShort: string
}

export function TopBar({ hoursWeekday, hoursWeekend, locationShort }: TopBarProps) {
  return (
    <div className={styles.topbar} role="complementary" aria-label="Informasi klinik">
      <span className={styles.topbarItem}>
        <Clock weight="regular" />
        {hoursWeekday}
      </span>
      <span className={styles.topbarDot} aria-hidden />
      <span className={styles.topbarItem}>
        <Clock weight="regular" />
        {hoursWeekend}
      </span>
      <span className={styles.topbarDot} aria-hidden />
      <span className={styles.topbarItem}>
        <MapPin weight="regular" />
        {locationShort}
      </span>
      <span className={styles.topbarDot} aria-hidden />
      <span className={styles.topbarItem}>
        <CalendarCheck weight="regular" />
        By appointment only
      </span>
    </div>
  )
}

interface NavbarProps {
  whatsappNumber: string
}

export function Navbar({ whatsappNumber }: NavbarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <>
      <nav className={styles.navbar} aria-label="Navigasi utama">
        <div className={styles.inner}>
          <Link href="/" className={styles.logo} aria-label="Amnion Clinic — beranda">
            <Image
              src="/images/amnion-logo.webp"
              alt="Amnion Clinic"
              width={180}
              height={48}
              priority
            />
          </Link>

          <ul className={styles.links}>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(isActive(link.href) && 'active')}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.cta}>
            <Button href="/booking" variant="primary" size="md">
              Buat Janji
            </Button>
          </div>

          <button
            type="button"
            className={styles.mobileToggle}
            aria-label="Buka menu navigasi"
            aria-expanded={isOpen}
            aria-controls="mobile-drawer"
            onClick={() => setIsOpen(true)}
          >
            <List weight="regular" />
          </button>
        </div>
      </nav>

      <div
        id="mobile-drawer"
        className={cn(styles.drawer, isOpen && styles.drawerOpen)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setIsOpen(false)
        }}
        aria-hidden={!isOpen}
      >
        <aside className={styles.drawerPanel} role="dialog" aria-modal="true" aria-label="Menu">
          <div className={styles.drawerHeader}>
            <Image
              src="/images/amnion-logo.webp"
              alt="Amnion Clinic"
              width={140}
              height={38}
            />
            <button
              type="button"
              className={styles.mobileToggle}
              aria-label="Tutup menu"
              onClick={() => setIsOpen(false)}
            >
              <X weight="regular" />
            </button>
          </div>

          <ul className={styles.drawerLinks}>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(isActive(link.href) && 'active')}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.drawerCta}>
            <Button href="/booking" variant="primary" size="lg" full>
              Buat Janji
            </Button>
            <Button
              href={`https://wa.me/${whatsappNumber}`}
              variant="whatsapp"
              size="lg"
              full
            >
              WhatsApp
            </Button>
          </div>
        </aside>
      </div>
    </>
  )
}
