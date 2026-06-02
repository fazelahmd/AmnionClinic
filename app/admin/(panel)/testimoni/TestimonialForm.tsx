'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  FloppyDisk,
  Image as ImageIcon,
  ImageSquare,
  Star,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { FormAlerts } from '@/components/admin/FormAlerts'
import { FormField } from '@/components/admin/FormField'
import { FormHeader } from '@/components/admin/FormHeader'
import { useApiFormSubmit } from '@/lib/hooks/useApiFormSubmit'
import { useImageUpload } from '@/lib/hooks/useImageUpload'
import { getInitials } from '@/lib/utils'
import styles from '@/styles/components/admin/DoctorForm.module.css'

export interface TestimonialFormInitial {
  id?: string
  name: string
  role: string
  content: string
  rating: number
  avatarUrl: string | null
  avatarInitials: string
  isPublished: boolean
  displayOrder: number
}

interface TestimonialFormProps {
  initial: TestimonialFormInitial
  mode: 'create' | 'edit'
}

export function TestimonialForm({ initial, mode }: TestimonialFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [name, setName] = useState(initial.name)
  const [role, setRole] = useState(initial.role)
  const [content, setContent] = useState(initial.content)
  const [rating, setRating] = useState(initial.rating)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initial.avatarUrl)
  const [avatarInitials, setAvatarInitials] = useState(initial.avatarInitials)
  const [avatarTouched, setAvatarTouched] = useState(mode === 'edit' && Boolean(initial.avatarInitials))
  const [isPublished, setIsPublished] = useState(initial.isPublished)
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
  } = useApiFormSubmit<{ id: string }>({
    defaultErrorMessage: 'Gagal menyimpan testimoni.',
  })

  const { uploading, fileInputRef, openPicker, uploadFromEvent } = useImageUpload({
    folder: 'testimonials',
    onSuccess: setAvatarUrl,
    onError: setFormError,
    onBeforeUpload: () => {
      setFormError(null)
      clearFieldError('avatarUrl')
    },
  })

  function onNameChange(v: string) {
    setName(v)
    if (!avatarTouched) {
      setAvatarInitials(getInitials(v).slice(0, 4))
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || uploading) return

    const payload = {
      name,
      role: role || null,
      content,
      rating,
      avatarUrl,
      avatarInitials,
      isPublished,
      displayOrder: Number(displayOrder) || 0,
    }

    const result = await submit({
      url: mode === 'create' ? '/api/testimoni' : `/api/testimoni/${initial.id}`,
      method: mode === 'create' ? 'POST' : 'PATCH',
      body: payload,
    })
    if (!result.ok) return

    if (mode === 'create') {
      startTransition(() => router.push('/admin/testimoni'))
    } else {
      startTransition(() => router.refresh())
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <FormHeader
        backHref="/admin/testimoni"
        eyebrow={mode === 'create' ? 'Testimoni Baru' : 'Edit Testimoni'}
        title={mode === 'create' ? 'Tambah Testimoni' : name || 'Edit Testimoni'}
      />
      <FormAlerts formError={formError} success={success} />

      <div className={styles.grid}>
        <section className={styles.col}>
          <h3 className={styles.sectionTitle}>Konten Testimoni</h3>

          <FormField label="Nama pemberi testimoni" error={errors.name} required>
            <input
              type="text"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Anisa Suherman"
              className={styles.input}
              maxLength={120}
              required
            />
          </FormField>

          <FormField
            label="Role / Konteks (opsional)"
            error={errors.role}
            hint="Contoh: Pasien Prenatal · Trimester 3, Peserta Workshop MPASI"
          >
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Pasien Prenatal · Trimester 3"
              className={styles.input}
              maxLength={140}
            />
          </FormField>

          <FormField label="Isi testimoni" error={errors.content} required hint="Min 10 karakter, maks 1500.">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Sistem by appointment-nya luar biasa…"
              className={styles.textarea}
              maxLength={1500}
              rows={6}
              required
            />
          </FormField>

          <FormField label="Rating" error={errors.rating} required>
            <StarRating value={rating} onChange={setRating} />
          </FormField>
        </section>

        <aside className={styles.col}>
          <h3 className={styles.sectionTitle}>Tampilan &amp; Status</h3>

          <div className={styles.photoBlock}>
            <div className={styles.photoPreview}>
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={`Preview foto ${name || 'testimoni'}`}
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
                {avatarUrl ? 'Ganti Foto' : 'Unggah Foto'}
              </button>
              {avatarUrl ? (
                <button
                  type="button"
                  onClick={() => setAvatarUrl(null)}
                  disabled={uploading || submitting}
                  className={styles.btnGhost}
                >
                  <Trash weight="regular" />
                  Hapus
                </button>
              ) : null}
            </div>
            <p className={styles.hint}>Opsional. Jika kosong, publik memakai inisial avatar.</p>
          </div>

          <FormField
            label="Inisial avatar"
            error={errors.avatarInitials}
            hint="Otomatis dari nama. Maks 4 karakter."
          >
            <input
              type="text"
              value={avatarInitials}
              onChange={(e) => {
                setAvatarTouched(true)
                setAvatarInitials(e.target.value.toUpperCase().slice(0, 4))
              }}
              placeholder="AS"
              className={styles.input}
              maxLength={4}
            />
          </FormField>

          <FormField label="Status">
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Publish (tampil di beranda &amp; section testimoni)</span>
            </label>
          </FormField>

          <FormField label="Urutan tampil" hint="Angka kecil tampil duluan. 0 = otomatis (createdAt).">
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
          onClick={() => router.push('/admin/testimoni')}
        >
          Batal
        </Button>
        <Button type="submit" variant="primary" size="md" disabled={submitting || uploading}>
          <FloppyDisk weight="regular" />
          {submitting || uploading
            ? 'Menyimpan…'
            : mode === 'create'
              ? 'Tambah Testimoni'
              : 'Simpan Perubahan'}
        </Button>
      </footer>
    </form>
  )
}

interface StarRatingProps {
  value: number
  onChange: (value: number) => void
}

function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <div role="radiogroup" aria-label="Rating" style={{ display: 'flex', gap: 'var(--s1)' }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= value
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} bintang`}
            onClick={() => onChange(n)}
            style={{
              padding: 'var(--s1)',
              background: 'transparent',
              border: 0,
              cursor: 'pointer',
              color: filled ? 'var(--gold)' : 'var(--ink5)',
              fontSize: 24,
              lineHeight: 1,
              display: 'inline-flex',
            }}
          >
            <Star weight={filled ? 'fill' : 'regular'} />
          </button>
        )
      })}
    </div>
  )
}
