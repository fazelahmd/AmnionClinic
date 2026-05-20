'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import styles from '@/styles/components/admin/AdminShell.module.css'

interface AdminShellChromeProps {
  adminName: string
  adminEmail: string
  pendingBookings?: number
  children: ReactNode
}

export function AdminShellChrome({
  adminName,
  adminEmail,
  pendingBookings,
  children,
}: AdminShellChromeProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  const closeMobile = useCallback(() => setMobileOpen(false), [])
  const openMobile = useCallback(() => setMobileOpen(true), [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  return (
    <div className={styles.shell}>
      <Sidebar
        pendingBookings={pendingBookings}
        mobileOpen={mobileOpen}
        onMobileClose={closeMobile}
      />
      {mobileOpen ? (
        <button
          type="button"
          className={styles.backdrop}
          onClick={closeMobile}
          aria-label="Tutup navigasi"
        />
      ) : null}
      <div className={styles.main}>
        <TopBar
          adminName={adminName}
          adminEmail={adminEmail}
          onMenuClick={openMobile}
          mobileMenuOpen={mobileOpen}
        />
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  )
}
