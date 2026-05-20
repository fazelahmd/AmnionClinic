'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SignOut } from '@phosphor-icons/react'
import styles from '@/styles/components/admin/TopBar.module.css'

export function LogoutButton() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function onClick() {
    if (busy) return
    setBusy(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      /* swallow — fallback to redirect anyway */
    }
    router.replace('/admin/login')
    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={styles.logout}
      aria-label="Keluar"
    >
      <SignOut weight="regular" />
      <span>{busy ? 'Keluar…' : 'Keluar'}</span>
    </button>
  )
}
