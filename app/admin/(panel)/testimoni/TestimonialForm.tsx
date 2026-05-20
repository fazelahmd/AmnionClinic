'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { FloppyDisk, Star } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { FormAlerts } from '@/components/admin/FormAlerts'
import { FormField } from '@/components/admin/FormField'
import { FormHeader } from '@/components/admin/FormHeader'
import { useAdminFormSubmit } from '@/lib/hooks/useAdminFormSubmit'
import { getInitials } from '@/lib/utils'
import styles from '@/styles/components/admin/DoctorForm.module.css'

export interface TestimonialFormInitial {
  id?: string
  name: string
  role: string
  content: string
  rating: number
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
    submit,
  } = useAdminFormSubmit<{ id: string }>({
    defaultErrorMessage: 'Gagal menyimpan testimoni.',
  })

  function onNameChange(v: string) {
    setName(v)
    if (!avatarTouched) {
      setAvatarInitials(getInitials(v).slice(0, 4))
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const payload = {
      name,
      role: role || null,
      content,
      rating,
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
        <Button type="submit" variant="primary" size="md" disabled={submitting}>
          <FloppyDisk weight="regular" />
          {submitting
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

