'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { BookingStatus } from '@prisma/client'
import {
  ArrowClockwise,
  CheckCircle,
  FloppyDisk,
  ProhibitInset,
  SealCheck,
  WarningCircle,
  WhatsappLogo,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { whatsappUrl } from '@/lib/utils'
import styles from '@/styles/components/admin/BookingDetail.module.css'

interface BookingActionsProps {
  bookingId: string
  initialStatus: BookingStatus
  initialAdminNotes: string
  patientName: string
  patientPhone: string
  service: string
}

interface ActionDef {
  label: string
  to: BookingStatus
  variant: 'success' | 'danger' | 'champagne' | 'secondary'
  icon: React.ReactNode
}

const NEXT_ACTIONS: Record<BookingStatus, ActionDef[]> = {
  PENDING: [
    { label: 'Konfirmasi', to: 'CONFIRMED', variant: 'success', icon: <CheckCircle weight="regular" /> },
    { label: 'Tolak', to: 'REJECTED', variant: 'danger', icon: <ProhibitInset weight="regular" /> },
  ],
  CONFIRMED: [
    { label: 'Tandai Selesai', to: 'COMPLETED', variant: 'champagne', icon: <SealCheck weight="regular" /> },
    { label: 'Batalkan', to: 'REJECTED', variant: 'danger', icon: <ProhibitInset weight="regular" /> },
  ],
  REJECTED: [
    { label: 'Buka Kembali', to: 'PENDING', variant: 'secondary', icon: <ArrowClockwise weight="regular" /> },
  ],
  COMPLETED: [
    { label: 'Buka Kembali', to: 'CONFIRMED', variant: 'secondary', icon: <ArrowClockwise weight="regular" /> },
  ],
}

function normalizeToInternational(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '')
  if (digits.startsWith('62')) return digits
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  return digits
}

export function BookingActions({
  bookingId,
  initialStatus,
  initialAdminNotes,
  patientName,
  patientPhone,
  service,
}: BookingActionsProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [status, setStatus] = useState<BookingStatus>(initialStatus)
  const [notes, setNotes] = useState(initialAdminNotes)
  const [savedNotes, setSavedNotes] = useState(initialAdminNotes)
  const [busy, setBusy] = useState<null | 'status' | 'notes'>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const dirty = notes !== savedNotes
  const actions = NEXT_ACTIONS[status]

  async function patch(payload: { status?: BookingStatus; adminNotes?: string }, kind: 'status' | 'notes') {
    setBusy(kind)
    setError(null)
    setSuccess(null)

    try {
      const res = await fetch(`/api/booking/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = (await res.json().catch(() => ({}))) as {
        error?: string
        data?: { status: BookingStatus; adminNotes: string | null }
        message?: string
      }

      if (!res.ok || !json.data) {
        setError(json.error ?? 'Gagal memperbarui booking.')
        return
      }

      setStatus(json.data.status)
      const newNotes = json.data.adminNotes ?? ''
      setNotes(newNotes)
      setSavedNotes(newNotes)
      setSuccess(json.message ?? 'Berhasil disimpan.')
      startTransition(() => router.refresh())
    } catch {
      setError('Tidak dapat menghubungi server.')
    } finally {
      setBusy(null)
    }
  }

  function updateStatus(target: BookingStatus) {
    if (busy) return
    void patch({ status: target }, 'status')
  }

  function saveNotes() {
    if (busy || !dirty) return
    void patch({ adminNotes: notes }, 'notes')
  }

  const waNumber = normalizeToInternational(patientPhone)
  const waMessage = `Halo ${patientName}, terima kasih telah membuat booking di Amnion Clinic untuk layanan ${service}. Tim kami ingin mengonfirmasi jadwal kunjungan Anda.`
  const waHref = waNumber ? whatsappUrl(waNumber, waMessage) : null

  return (
    <aside className={styles.actions}>
      <header className={styles.actionsHeader}>
        <div>
          <span className={styles.eyebrow}>Aksi Admin</span>
          <h3 className={styles.sectionTitle}>Status</h3>
        </div>
        <StatusBadge status={status} size="md" />
      </header>

      {error ? (
        <div className={styles.alert} role="alert">
          <WarningCircle weight="fill" />
          <span>{error}</span>
        </div>
      ) : null}

      {success ? (
        <div className={styles.alertSuccess} role="status">
          <CheckCircle weight="fill" />
          <span>{success}</span>
        </div>
      ) : null}

      <div className={styles.actionButtons}>
        {actions.map((act) => (
          <Button
            key={act.to}
            variant={act.variant}
            size="md"
            full
            onClick={() => updateStatus(act.to)}
            disabled={busy !== null}
          >
            {act.icon}
            {busy === 'status' ? 'Memproses…' : act.label}
          </Button>
        ))}
      </div>

      <div className={styles.divider} />

      <label className={styles.notesField}>
        <span className={styles.notesLabel}>Catatan Admin</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={5}
          maxLength={2000}
          placeholder="Catatan internal — tidak terlihat oleh pasien."
          className={styles.notesInput}
          disabled={busy !== null}
        />
        <span className={styles.notesMeta}>{notes.length} / 2000</span>
      </label>

      <Button
        type="button"
        variant="primary"
        size="md"
        full
        onClick={saveNotes}
        disabled={busy !== null || !dirty}
      >
        <FloppyDisk weight="regular" />
        {busy === 'notes' ? 'Menyimpan…' : 'Simpan Catatan'}
      </Button>

      <div className={styles.divider} />

      {waHref ? (
        <Button href={waHref} variant="whatsapp" size="md" full target="_blank" rel="noopener noreferrer">
          <WhatsappLogo weight="fill" />
          Hubungi via WhatsApp
        </Button>
      ) : (
        <p className={styles.dim}>Nomor pasien tidak valid untuk WhatsApp.</p>
      )}
    </aside>
  )
}
