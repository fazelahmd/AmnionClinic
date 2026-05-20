'use client'

import { usePathname } from 'next/navigation'
import { Bell, List } from '@phosphor-icons/react'
import { getInitials } from '@/lib/utils'
import { LogoutButton } from './LogoutButton'
import styles from '@/styles/components/admin/TopBar.module.css'

interface TopBarProps {
  adminName: string
  adminEmail: string
  onMenuClick?: () => void
  mobileMenuOpen?: boolean
}

const TITLE_MAP: Array<[RegExp, string]> = [
  [/^\/admin\/dashboard/, 'Dashboard'],
  [/^\/admin\/booking/, 'Booking'],
  [/^\/admin\/promo/, 'Promo'],
  [/^\/admin\/dokter/, 'Dokter'],
  [/^\/admin\/layanan/, 'Layanan'],
  [/^\/admin\/kelas/, 'Kelas'],
  [/^\/admin\/blog/, 'Blog'],
  [/^\/admin\/testimoni/, 'Testimoni'],
  [/^\/admin\/settings/, 'Pengaturan'],
]

function deriveTitle(pathname: string): string {
  for (const [re, title] of TITLE_MAP) {
    if (re.test(pathname)) return title
  }
  return 'Admin'
}

export function TopBar({ adminName, adminEmail, onMenuClick, mobileMenuOpen }: TopBarProps) {
  const pathname = usePathname()
  const title = deriveTitle(pathname)
  const initials = getInitials(adminName || adminEmail)

  return (
    <header className={styles.topbar}>
      {onMenuClick ? (
        <button
          type="button"
          className={styles.menuBtn}
          onClick={onMenuClick}
          aria-label="Buka navigasi"
          aria-expanded={mobileMenuOpen ?? false}
        >
          <List weight="regular" />
        </button>
      ) : null}
      <div className={styles.left}>
        <span className={styles.eyebrow}>Amnion · Admin</span>
        <h1 className={styles.title}>{title}</h1>
      </div>

      <div className={styles.right}>
        <button type="button" className={styles.iconBtn} aria-label="Notifikasi" disabled>
          <Bell weight="regular" />
        </button>

        <div className={styles.user}>
          <span className={styles.avatar} aria-hidden>{initials || 'A'}</span>
          <span className={styles.userMeta}>
            <span className={styles.userName}>{adminName || 'Admin'}</span>
            <span className={styles.userEmail}>{adminEmail}</span>
          </span>
        </div>

        <LogoutButton />
      </div>
    </header>
  )
}
