'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  PencilSimple,
  Trash,
  WarningCircle,
  X,
} from '@phosphor-icons/react'
import styles from '@/styles/components/admin/AdminDokter.module.css'

interface TestimonialListItemProps {
  id: string
  name: string
}

export function TestimonialListItem({ id, name }: TestimonialListItemProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function performDelete() {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/testimoni/${id}`, { method: 'DELETE' })
      const json = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setError(json.error ?? 'Gagal menghapus testimoni.')
        setBusy(false)
        return
      }
      setConfirm(false)
      startTransition(() => router.refresh())
    } catch {
      setError('Tidak dapat menghubungi server.')
      setBusy(false)
    }
  }

  return (
    <div className={styles.cardActions}>
      {confirm ? (
        <div className={styles.confirm} role="alertdialog" aria-label={`Konfirmasi hapus ${name}`}>
          <p className={styles.confirmText}>
            <WarningCircle weight="fill" />
            Hapus testimoni dari <strong>{name}</strong>?
          </p>
          <div className={styles.confirmButtons}>
            <button
              type="button"
              onClick={() => setConfirm(false)}
              className={styles.btnGhost}
              disabled={busy}
            >
              <X weight="regular" />
              Batal
            </button>
            <button
              type="button"
              onClick={performDelete}
              className={styles.btnDanger}
              disabled={busy}
            >
              <Trash weight="regular" />
              {busy ? 'Menghapus…' : 'Hapus'}
            </button>
          </div>
          {error ? <p className={styles.errorMsg}>{error}</p> : null}
        </div>
      ) : (
        <>
          <Link href={`/admin/testimoni/${id}`} className={styles.btnEdit}>
            <PencilSimple weight="regular" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setConfirm(true)}
            className={styles.btnDangerOutline}
            aria-label={`Hapus ${name}`}
          >
            <Trash weight="regular" />
          </button>
        </>
      )}
    </div>
  )
}
