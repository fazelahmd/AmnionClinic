'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from '@phosphor-icons/react'
import styles from '@/styles/components/admin/DoctorForm.module.css'

interface FormHeaderProps {
  /** URL untuk tombol "Kembali" — biasanya halaman list di /admin/<resource>. */
  backHref: string
  /** Teks eyebrow di atas judul (mis. "Dokter Baru" / "Edit Dokter"). */
  eyebrow: string
  /** Judul besar di bawah eyebrow. */
  title: string
}

/**
 * Header standar untuk form create/edit di admin: tombol back kiri,
 * eyebrow + title kanan. Pakai di semua form kecuali yang single-page
 * (mis. TentangForm yang tidak punya halaman list).
 */
export function FormHeader({ backHref, eyebrow, title }: FormHeaderProps) {
  const router = useRouter()
  return (
    <header className={styles.header}>
      <button
        type="button"
        onClick={() => router.push(backHref)}
        className={styles.backBtn}
      >
        <ArrowLeft weight="regular" />
        Kembali
      </button>
      <div className={styles.headerMeta}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <h2 className={styles.title}>{title}</h2>
      </div>
    </header>
  )
}
