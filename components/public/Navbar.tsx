'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { CalendarCheck, CaretDown, Clock, List, MapPin, X } from '@phosphor-icons/react/dist/ssr'
import { Button } from '@/components/ui/Button'
import { SERVICE_NAV_LINKS, SITE_NAV_LINKS } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/Navbar.module.css'

interface NavLink {
  href: string
  label: string
}

interface TopBarProps {
  hoursWeekday: string
  hoursWeekend: string
  /** Lokasi singkat untuk topbar (mis. "Bintaro Sektor 9, Tangerang Selatan"). */
  locationShort: string
  appointmentLabel?: string
}

export function TopBar({
  hoursWeekday,
  hoursWeekend,
  locationShort,
  appointmentLabel = 'By appointment only',
}: TopBarProps) {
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
        {appointmentLabel}
      </span>
    </div>
  )
}

interface NavbarProps {
  servicesDropdownLabel?: string
  bookingLabel?: string
  drawerServicesTitle?: string
  drawerNavigationTitle?: string
  serviceNavLinks?: NavLink[]
  siteNavLinks?: NavLink[]
}

export function Navbar({
  servicesDropdownLabel = 'Layanan',
  bookingLabel = 'Buat Janji',
  drawerServicesTitle = 'Layanan',
  drawerNavigationTitle = 'Navigasi',
  serviceNavLinks = [...SERVICE_NAV_LINKS],
  siteNavLinks = [...SITE_NAV_LINKS],
}: NavbarProps) {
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

  const navigationLinks = siteNavLinks.filter((link) => link.href !== '/booking')
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)
  const isServicesActive =
    pathname === '/layanan' || serviceNavLinks.some((link) => isActive(link.href))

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
            <li className={styles.dropdown}>
              <Link
                href="/layanan"
                className={cn(styles.dropdownTrigger, isServicesActive && styles.activeLink)}
                aria-current={pathname === '/layanan' ? 'page' : undefined}
              >
                {servicesDropdownLabel}
                <CaretDown weight="regular" />
              </Link>
              <div className={styles.dropdownMenu} aria-label="Layanan">
                {serviceNavLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive(link.href) ? 'page' : undefined}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </li>

            {navigationLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={styles.navLink}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.cta}>
            <Button href="/booking" variant="primary" size="sm" className={styles.bookingButton}>
              {bookingLabel}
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

          <div className={styles.drawerGroups}>
            <div>
              <p className={styles.drawerGroupTitle}>{drawerServicesTitle}</p>
              <ul className={styles.drawerLinks}>
                {serviceNavLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href) ? 'page' : undefined}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className={styles.drawerGroupTitle}>{drawerNavigationTitle}</p>
              <ul className={styles.drawerLinks}>
                {navigationLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href) ? 'page' : undefined}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.drawerCta}>
              <Button href="/booking" variant="primary" size="md" className={styles.drawerBookingButton}>
                {bookingLabel}
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
