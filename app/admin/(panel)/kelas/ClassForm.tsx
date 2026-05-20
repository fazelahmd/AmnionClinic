'use client'

import {
  useState,
  useTransition,
  type FormEvent,
} from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  FloppyDisk,
  Image as ImageIcon,
  ImageSquare,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { FormAlerts } from '@/components/admin/FormAlerts'
import { FormField } from '@/components/admin/FormField'
import { FormHeader } from '@/components/admin/FormHeader'
import { useAdminFormSubmit } from '@/lib/hooks/useAdminFormSubmit'
import { useImageUpload } from '@/lib/hooks/useImageUpload'
import { formatRupiah } from '@/lib/utils'
import styles from '@/styles/components/admin/DoctorForm.module.css'

export interface ClassFormInitial {
  id?: string
  title: string
  description: string
  scheduleDay: string
  scheduleTime: string
  price: number
  priceOld: number | null
  quota: number
  isActive: boolean
  nextSession: string | null // YYYY-MM-DD or null
  photoUrl: string | null
}

interface ClassFormProps {
  initial: ClassFormInitial
  mode: 'create' | 'edit'
}

function toDateInputValue(value: string | Date | null): string {
  if (!value) return ''
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return ''
  const yyyy = date.getUTCFullYear()
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(date.getUTCDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function ClassForm({ initial, mode }: ClassFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [title, setTitle] = useState(initial.title)
  const [description, setDescription] = useState(initial.description)
  const [scheduleDay, setScheduleDay] = useState(initial.scheduleDay)
  const [scheduleTime, setScheduleTime] = useState(initial.scheduleTime)
  const [price, setPrice] = useState(String(initial.price ?? 0))
  const [priceOld, setPriceOld] = useState(initial.priceOld ? String(initial.priceOld) : '')
  const [quota, setQuota] = useState(String(initial.quota ?? 0))
  const [isActive, setIsActive] = useState(initial.isActive)
  const [nextSession, setNextSession] = useState(toDateInputValue(initial.nextSession))
  const [photoUrl, setPhotoUrl] = useState<string | null>(initial.photoUrl)

  const {
    submitting,
    formError,
    fieldErrors: errors,
    success,
    setSubmitting,
    setFormError,
    clearFieldError,
    submit,
  } = useAdminFormSubmit<{ id: string }>({
    defaultErrorMessage: 'Gagal menyimpan kelas.',
  })

  const { uploading, fileInputRef, openPicker, uploadFromEvent } = useImageUpload({
    folder: 'classes',
    onSuccess: setPhotoUrl,
    onError: setFormError,
    onBeforeUpload: () => {
      setFormError(null)
      clearFieldError('photoUrl')
    },
  })

  const priceNum = Number(price.replace(/[^\d]/g, '')) || 0
  const priceOldNum = Number(priceOld.replace(/[^\d]/g, '')) || 0
  const quotaNum = Number(quota.replace(/[^\d]/g, '')) || 0

async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || uploading) return

    const payload = {
      title,
      description,
      scheduleDay,
      scheduleTime,
      price: priceNum,
      priceOld: priceOldNum > 0 ? priceOldNum : null,
      quota: quotaNum,
      isActive,
      nextSession: nextSession || null,
      photoUrl,
    }

    const result = await submit({
      url: mode === 'create' ? '/api/kelas' : `/api/kelas/${initial.id}`,
      method: mode === 'create' ? 'POST' : 'PATCH',
      body: payload,
    })
    if (!result.ok) return

    if (mode === 'create') {
      startTransition(() => router.push('/admin/kelas'))
    } else {
      startTransition(() => router.refresh())
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <FormHeader
        backHref="/admin/kelas"
        eyebrow={mode === 'create' ? 'Kelas Baru' : 'Edit Kelas'}
        title={mode === 'create' ? 'Tambah Kelas / Workshop' : title || 'Edit Kelas'}
      />
      <FormAlerts formError={formError} success={success} />

      <div className={styles.grid}>
        <section className={styles.col}>
          <h3 className={styles.sectionTitle}>Informasi Kelas</h3>

          <FormField label="Judul kelas" error={errors.title} required>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Prenatal Yoga"
              className={styles.input}
              maxLength={140}
              required
            />
          </FormField>

          <FormField label="Deskripsi" error={errors.description} required hint="Minimal 10 karakter, maksimal 2000.">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Sesi yoga 60 menit yang dirancang untuk meredakan keluhan kehamilan…"
              className={styles.textarea}
              maxLength={2000}
              rows={5}
              required
            />
          </FormField>

          <div className={styles.row2}>
            <FormField label="Hari / Jadwal" error={errors.scheduleDay} required hint="Contoh: Kamis & Minggu, atau Sabtu, 21 Jun">
              <input
                type="text"
                value={scheduleDay}
                onChange={(e) => setScheduleDay(e.target.value)}
                placeholder="Kamis & Minggu"
                className={styles.input}
                maxLength={80}
                required
              />
            </FormField>

            <FormField label="Waktu" error={errors.scheduleTime} required hint="Contoh: 09.00 WIB">
              <input
                type="text"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                placeholder="09.00 WIB"
                className={styles.input}
                maxLength={80}
                required
              />
            </FormField>
          </div>

          <div className={styles.row2}>
            <FormField
              label="Harga (Rp)"
              error={errors.price}
              required
              hint={
                priceNum > 0
                  ? `Tampil: ${formatRupiah(priceNum)}`
                  : 'Isi 0 untuk gratis.'
              }
            >
              <input
                type="text"
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ''))}
                placeholder="50000"
                className={styles.input}
                required
              />
            </FormField>

            <FormField
              label="Harga coret (opsional)"
              error={errors.priceOld}
              hint={
                priceOldNum > 0
                  ? `Tampil: ${formatRupiah(priceOldNum)}`
                  : 'Kosongkan jika tidak ada promo.'
              }
            >
              <input
                type="text"
                inputMode="numeric"
                value={priceOld}
                onChange={(e) => setPriceOld(e.target.value.replace(/[^\d]/g, ''))}
                placeholder="75000"
                className={styles.input}
              />
            </FormField>
          </div>

          <div className={styles.row2}>
            <FormField
              label="Kuota peserta"
              error={errors.quota}
              required
              hint="Isi 0 untuk tanpa batas (mis. webinar)."
            >
              <input
                type="text"
                inputMode="numeric"
                value={quota}
                onChange={(e) => setQuota(e.target.value.replace(/[^\d]/g, ''))}
                placeholder="10"
                className={styles.input}
                required
              />
            </FormField>

            <FormField
              label="Sesi berikutnya (opsional)"
              error={errors.nextSession}
              hint="Tanggal sesi terdekat. Kosongkan untuk kelas berulang."
            >
              <input
                type="date"
                value={nextSession}
                onChange={(e) => setNextSession(e.target.value)}
                className={styles.input}
              />
            </FormField>
          </div>
        </section>

        <aside className={styles.col}>
          <h3 className={styles.sectionTitle}>Foto & Status</h3>

          <div className={styles.photoBlock}>
            <div className={styles.photoPreview}>
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt="Preview foto kelas"
                  fill
                  sizes="320px"
                  className={styles.photoImg}
                />
              ) : (
                <ImageSquare weight="regular" className={styles.photoPlaceholder} />
              )}
              {uploading ? (
                <div className={styles.photoOverlay}>
                  <ImageIcon weight="regular" />
                  <span>Mengunggah…</span>
                </div>
              ) : null}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
              onChange={uploadFromEvent}
              className={styles.fileInput}
              aria-hidden
            />

            <div className={styles.photoActions}>
              <button
                type="button"
                onClick={openPicker}
                disabled={uploading || submitting}
                className={styles.btnSecondary}
              >
                <UploadSimple weight="regular" />
                {photoUrl ? 'Ganti Foto' : 'Unggah Foto'}
              </button>
              {photoUrl ? (
                <button
                  type="button"
                  onClick={() => setPhotoUrl(null)}
                  disabled={uploading || submitting}
                  className={styles.btnGhost}
                >
                  <Trash weight="regular" />
                  Hapus
                </button>
              ) : null}
            </div>
            <p className={styles.hint}>JPG/PNG/WebP/AVIF, maks 5 MB.</p>
          </div>

          <FormField label="Status">
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Aktif (terima pendaftaran &amp; tampil di publik)</span>
            </label>
          </FormField>
        </aside>
      </div>

      <footer className={styles.footer}>
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => router.push('/admin/kelas')}
        >
          Batal
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={submitting || uploading}
        >
          <FloppyDisk weight="regular" />
          {submitting
            ? 'Menyimpan…'
            : mode === 'create'
              ? 'Tambah Kelas'
              : 'Simpan Perubahan'}
        </Button>
      </footer>
    </form>
  )
}

