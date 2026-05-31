'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  Article,
  Books,
  CalendarCheck,
  ChartLineUp,
  Chats,
  FlowerLotus,
  Gear,
  GlobeHemisphereWest,
  Info,
  Megaphone,
  Stethoscope,
  UsersThree,
  X,
} from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/admin/Sidebar.module.css'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  badge?: number | string
}

interface NavGroup {
  title: string
  items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Utama',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: <ChartLineUp weight="regular" /> },
      { href: '/admin/booking', label: 'Booking', icon: <CalendarCheck weight="regular" /> },
    ],
  },
  {
    title: 'Konten',
    items: [
      { href: '/admin/promo', label: 'Promo', icon: <Megaphone weight="regular" /> },
      { href: '/admin/konten', label: 'Konten Publik', icon: <GlobeHemisphereWest weight="regular" /> },
      { href: '/admin/tentang', label: 'Tentang Klinik', icon: <Info weight="regular" /> },
      { href: '/admin/dokter', label: 'Dokter', icon: <Stethoscope weight="regular" /> },
      { href: '/admin/layanan', label: 'Layanan', icon: <FlowerLotus weight="regular" /> },
      { href: '/admin/kelas', label: 'Kelas', icon: <UsersThree weight="regular" /> },
      { href: '/admin/blog', label: 'Blog', icon: <Article weight="regular" /> },
      { href: '/admin/testimoni', label: 'Testimoni', icon: <Chats weight="regular" /> },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { href: '/admin/settings', label: 'Pengaturan', icon: <Gear weight="regular" /> },
    ],
  },
]

interface SidebarProps {
  pendingBookings?: number
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export function Sidebar({ pendingBookings, mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname()

  function isActive(href: string) {
    if (pathname === href) return true
    return pathname.startsWith(`${href}/`)
  }

  return (
    <aside
      className={cn(styles.sidebar, mobileOpen && styles.sidebarOpen)}
      aria-label="Navigasi admin"
    >
      <div className={styles.brand}>
        <Image
          src="/images/amnion-logo.webp"
          alt="Amnion Clinic"
          width={152}
          height={38}
          className={styles.brandLogo}
          priority
        />
        <span className={styles.brandSubtitle}>Admin Panel</span>
        {onMobileClose ? (
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onMobileClose}
            aria-label="Tutup navigasi"
          >
            <X weight="regular" />
          </button>
        ) : null}
      </div>

      <nav className={styles.nav}>
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className={styles.group}>
            <span className={styles.groupTitle}>{group.title}</span>
            <ul className={styles.list}>
              {group.items.map((item) => {
                const active = isActive(item.href)
                const showBadge =
                  item.href === '/admin/booking' &&
                  typeof pendingBookings === 'number' &&
                  pendingBookings > 0
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(styles.link, active && styles.linkActive)}
                      aria-current={active ? 'page' : undefined}
                    >
                      <span className={styles.icon}>{item.icon}</span>
                      <span className={styles.label}>{item.label}</span>
                      {showBadge ? (
                        <span className={styles.badge}>{pendingBookings}</span>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={styles.foot}>
        <Books weight="regular" />
        <span>v0.1 · Internal</span>
      </div>
    </aside>
  )
}
