'use client'

import {
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  FloppyDisk,
  ImageSquare,
  Plus,
  Spinner,
  Trash,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { FormAlerts } from '@/components/admin/FormAlerts'
import { FormField } from '@/components/admin/FormField'
import { FormHeader } from '@/components/admin/FormHeader'
import { useAdminFormSubmit } from '@/lib/hooks/useAdminFormSubmit'
import { useImageUpload } from '@/lib/hooks/useImageUpload'
import styles from '@/styles/components/admin/DoctorForm.module.css'
import photoStyles from '@/styles/components/admin/PromoPhotoManager.module.css'

const MAX_PHOTOS = 10

export interface PromoFormInitial {
  id?: string
  title: string
  caption: string
  photos: string[]
  waMessage: string
  ctaLabel: string
  eventDate: string | null
  isActive: boolean
  displayOrder: number
}

interface PromoFormProps {
  initial: PromoFormInitial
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

export function PromoForm({ initial, mode }: PromoFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [title, setTitle] = useState(initial.title)
  const [caption, setCaption] = useState(initial.caption)
  const [photos, setPhotos] = useState<string[]>(initial.photos)
  const [waMessage, setWaMessage] = useState(initial.waMessage)
  const [ctaLabel, setCtaLabel] = useState(initial.ctaLabel)
  const [eventDate, setEventDate] = useState(toDateInputValue(initial.eventDate))
  const [isActive, setIsActive] = useState(initial.isActive)
  const [displayOrder, setDisplayOrder] = useState(String(initial.displayOrder))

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
    defaultErrorMessage: 'Gagal menyimpan promo.',
  })

  const {
    uploading,
    fileInputRef,
    openPicker,
    uploadOne,
    withUploading,
  } = useImageUpload({ folder: 'promos' })

  async function onPhotosSelected(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    setFormError(null)
    clearFieldError('photos')

    const slotsLeft = MAX_PHOTOS - photos.length
    const queue = files.slice(0, Math.max(0, slotsLeft))
    const uploaded = await withUploading(async () => {
      const urls: string[] = []
      for (const file of queue) {
        const result = await uploadOne(file)
        if ('error' in result) {
          setFormError(`Gagal upload "${file.name}": ${result.error}`)
          break
        }
        urls.push(result.url)
      }
      return urls
    })

    if (uploaded.length > 0) {
      setPhotos((prev) => [...prev, ...uploaded].slice(0, MAX_PHOTOS))
    }

    if (files.length > slotsLeft) {
      setFormError(
        `Maksimal ${MAX_PHOTOS} foto per promo. ${files.length - slotsLeft} foto tidak dimasukkan.`,
      )
    }
  }

  function removePhotoAt(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
    clearFieldError('photos')
  }

  function movePhoto(index: number, direction: -1 | 1) {
    setPhotos((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || uploading) return

    const payload = {
      title,
      caption,
      photos,
      waMessage,
      ctaLabel: ctaLabel || null,
      eventDate: eventDate || null,
      isActive,
      displayOrder: Number(displayOrder) || 0,
    }

    const result = await submit({
      url: mode === 'create' ? '/api/promo' : `/api/promo/${initial.id}`,
      method: mode === 'create' ? 'POST' : 'PATCH',
      body: payload,
    })
    if (!result.ok) return

    if (mode === 'create') {
      startTransition(() => router.push('/admin/promo'))
    } else {
      startTransition(() => router.refresh())
      setSubmitting(false)
    }
  }

  const canAddMore = photos.length < MAX_PHOTOS
  const disableAll = submitting || uploading

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <FormHeader
        backHref="/admin/promo"
        eyebrow={mode === 'create' ? 'Promo Baru' : 'Edit Promo'}
        title={mode === 'create' ? 'Tambah Promo / Pengumuman' : title || 'Edit Promo'}
      />
      <FormAlerts formError={formError} success={success} />

      <div className={styles.grid}>
        <section className={styles.col}>
          <h3 className={styles.sectionTitle}>Konten Promo</h3>

          <FormField label="Judul promo" error={errors.title} required hint="Contoh: Talkshow Parenting & Tantrum Anak.">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Talkshow Parenting & Tantrum Anak"
              className={styles.input}
              maxLength={160}
              required
            />
          </FormField>

          <FormField
            label="Caption (seperti Instagram)"
            error={errors.caption}
            required
            hint="Multiline text. Baris baru akan dipertahankan. Maks 2200 karakter."
          >
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={
                'Gabung talkshow eksklusif bersama dr. Dhimas Sp.A — bahas tantrum & cara mendampingi anak dengan tenang.\n\nSabtu, 25 Mei · 14.00 WIB\nKuota terbatas — daftar dulu ya, Bun!'
              }
              className={styles.textarea}
              maxLength={2200}
              rows={8}
              required
            />
          </FormField>

          <FormField
            label="Pesan WhatsApp (saat CTA diklik)"
            error={errors.waMessage}
            required
            hint="Pesan yang otomatis diisi di WhatsApp setelah pengunjung klik tombol CTA."
          >
            <textarea
              value={waMessage}
              onChange={(e) => setWaMessage(e.target.value)}
              placeholder="Halo Amnion Clinic, saya tertarik dengan Talkshow Parenting tanggal 25 Mei. Mohon info pendaftarannya."
              className={styles.textarea}
              maxLength={1000}
              rows={4}
              required
            />
          </FormField>
        </section>

        <aside className={styles.col}>
          <h3 className={styles.sectionTitle}>Foto, Jadwal &amp; Status</h3>

          <FormField
            label={`Foto promo (${photos.length}/${MAX_PHOTOS})`}
            error={errors.photos}
            required
            hint="Bisa beberapa foto dalam 1 promo — akan tampil sebagai slider. Urutan kiri-atas tampil pertama. JPG/PNG/WebP/AVIF, maks 5 MB per foto."
          >
            <div className={photoStyles.wrap}>
              {photos.length === 0 && !uploading ? (
                <button
                  type="button"
                  onClick={openPicker}
                  className={photoStyles.adder}
                  disabled={disableAll}
                >
                  <Plus weight="regular" />
                  Unggah Foto
                </button>
              ) : (
                <div className={photoStyles.grid}>
                  {photos.map((src, i) => (
                    <div key={`${src}-${i}`} className={photoStyles.thumb}>
                      <Image
                        src={src}
                        alt={`Foto ${i + 1}`}
                        fill
                        sizes="160px"
                        className={photoStyles.thumbImg}
                      />
                      <span className={photoStyles.thumbOrder}>{i + 1}</span>
                      <div className={photoStyles.thumbActions}>
                        <button
                          type="button"
                          onClick={() => movePhoto(i, -1)}
                          disabled={disableAll || i === 0}
                          className={photoStyles.thumbBtn}
                          aria-label={`Pindah foto ${i + 1} ke kiri`}
                          title="Pindah ke kiri"
                        >
                          <ArrowLeftIcon weight="bold" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePhoto(i, 1)}
                          disabled={disableAll || i === photos.length - 1}
                          className={photoStyles.thumbBtn}
                          aria-label={`Pindah foto ${i + 1} ke kanan`}
                          title="Pindah ke kanan"
                        >
                          <ArrowRightIcon weight="bold" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePhotoAt(i)}
                          disabled={disableAll}
                          className={`${photoStyles.thumbBtn} ${photoStyles.thumbBtnDanger}`}
                          aria-label={`Hapus foto ${i + 1}`}
                          title="Hapus"
                        >
                          <Trash weight="regular" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {canAddMore ? (
                    <button
                      type="button"
                      onClick={openPicker}
                      className={photoStyles.adder}
                      disabled={disableAll}
                      aria-label="Tambah foto"
                    >
                      {uploading ? (
                        <>
                          <Spinner weight="regular" />
                          Mengunggah…
                        </>
                      ) : (
                        <>
                          <Plus weight="regular" />
                          Tambah Foto
                        </>
                      )}
                    </button>
                  ) : null}
                </div>
              )}

              {photos.length === 0 ? (
                <div className={photoStyles.empty}>
                  <ImageSquare weight="regular" /> Belum ada foto. Unggah minimal 1 foto.
                </div>
              ) : null}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
                onChange={onPhotosSelected}
                className={styles.fileInput}
                multiple
                aria-hidden
              />
            </div>
          </FormField>

          <FormField
            label="Label CTA (opsional)"
            error={errors.ctaLabel}
            hint="Default: 'Daftar via WhatsApp'."
          >
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="Daftar Talkshow"
              className={styles.input}
              maxLength={60}
            />
          </FormField>

          <FormField
            label="Tanggal event (opsional)"
            error={errors.eventDate}
            hint="Tampil sebagai badge di kartu promo."
          >
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={styles.input}
            />
          </FormField>

          <FormField label="Status">
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Aktif (tampil di carousel beranda)</span>
            </label>
          </FormField>

          <FormField label="Urutan tampil" hint="Angka kecil tampil duluan di carousel.">
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className={styles.input}
              min={0}
              max={999}
            />
          </FormField>
        </aside>
      </div>

      <footer className={styles.footer}>
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => router.push('/admin/promo')}
        >
          Batal
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={disableAll}
        >
          <FloppyDisk weight="regular" />
          {submitting
            ? 'Menyimpan…'
            : mode === 'create'
              ? 'Tambah Promo'
              : 'Simpan Perubahan'}
        </Button>
      </footer>
    </form>
  )
}

