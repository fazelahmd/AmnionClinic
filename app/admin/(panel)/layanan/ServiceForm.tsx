'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Pilar } from '@prisma/client'
import {
  ArrowLeft,
  CheckCircle,
  FloppyDisk,
  WarningCircle,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { RichTextEditor } from '@/components/admin/RichTextEditor'
import { slugify } from '@/lib/utils'
import styles from '@/styles/components/admin/DoctorForm.module.css'

export interface ServiceFormInitial {
  slug: string
  pilar: Pilar
  title: string
  description: string
  content: string
  iconName: string
  isActive: boolean
  displayOrder: number
  originalSlug?: string
}

interface ServiceFormProps {
  initial: ServiceFormInitial
  mode: 'create' | 'edit'
}

const PILAR_LABEL: Record<Pilar, string> = {
  KEHAMILAN: 'Kehamilan & Women',
  ANAK: 'Anak & Keluarga',
  BEAUTY_WELLNESS: 'Beauty & Wellness',
}

const PILARS = Object.values(Pilar)

export function ServiceForm({ initial, mode }: ServiceFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [title, setTitle] = useState(initial.title)
  const [slug, setSlug] = useState(initial.slug)
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')
  const [pilar, setPilar] = useState<Pilar>(initial.pilar)
  const [description, setDescription] = useState(initial.description)
  const [content, setContent] = useState(initial.content)
  const [iconName, setIconName] = useState(initial.iconName)
  const [isActive, setIsActive] = useState(initial.isActive)
  const [displayOrder, setDisplayOrder] = useState(String(initial.displayOrder))

  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  function onTitleChange(v: string) {
    setTitle(v)
    if (!slugTouched) setSlug(slugify(v))
  }

  function onSlugChange(v: string) {
    setSlugTouched(true)
    setSlug(slugify(v))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setFormError(null)
    setSuccess(null)
    setErrors({})

    const payload = {
      slug,
      pilar,
      title,
      description,
      content,
      iconName: iconName || null,
      isActive,
      displayOrder: Number(displayOrder) || 0,
    }

    const targetSlug = mode === 'create' ? null : initial.originalSlug ?? initial.slug
    const url = mode === 'create' ? '/api/layanan' : `/api/layanan/${targetSlug}`
    const method = mode === 'create' ? 'POST' : 'PATCH'

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = (await res.json().catch(() => ({}))) as {
        error?: string
        errors?: Record<string, string>
        data?: { slug: string }
        message?: string
      }
      if (!res.ok) {
        setFormError(json.error ?? 'Gagal menyimpan layanan.')
        if (json.errors) setErrors(json.errors)
        setSubmitting(false)
        return
      }

      setSuccess(json.message ?? 'Tersimpan.')
      if (mode === 'create') {
        startTransition(() => router.push('/admin/layanan'))
      } else if (json.data?.slug && json.data.slug !== targetSlug) {
        startTransition(() => router.replace(`/admin/layanan/${json.data!.slug}`))
        setSubmitting(false)
      } else {
        startTransition(() => router.refresh())
        setSubmitting(false)
      }
    } catch {
      setFormError('Tidak dapat menghubungi server.')
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <header className={styles.header}>
        <button
          type="button"
          onClick={() => router.push('/admin/layanan')}
          className={styles.backBtn}
        >
          <ArrowLeft weight="regular" />
          Kembali
        </button>
        <div className={styles.headerMeta}>
          <span className={styles.eyebrow}>
            {mode === 'create' ? 'Layanan Baru' : 'Edit Layanan'}
          </span>
          <h2 className={styles.title}>
            {mode === 'create' ? 'Tambah Layanan' : title || 'Edit Layanan'}
          </h2>
        </div>
      </header>

      {formError ? (
        <div className={styles.alert} role="alert">
          <WarningCircle weight="fill" />
          <span>{formError}</span>
        </div>
      ) : null}

      {success ? (
        <div className={styles.alertSuccess} role="status">
          <CheckCircle weight="fill" />
          <span>{success}</span>
        </div>
      ) : null}

      <div className={styles.grid}>
        <section className={styles.col}>
          <h3 className={styles.sectionTitle}>Konten Layanan</h3>

          <Field label="Judul layanan" error={errors.title} required>
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Prenatal & Women's Care"
              className={styles.input}
              maxLength={120}
              required
            />
          </Field>

          <Field
            label="Slug URL"
            error={errors.slug}
            required
            hint="Otomatis dari judul. Akan menjadi /layanan/[slug]."
          >
            <input
              type="text"
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              placeholder="kehamilan"
              className={styles.input}
              maxLength={120}
              required
            />
          </Field>

          <Field
            label="Ringkasan singkat"
            error={errors.description}
            required
            hint="Tampil di hero & detail page. Maks 600 karakter."
          >
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Konsultasi pra-kehamilan, USG 2D/4D, fetal medicine…"
              className={styles.textarea}
              maxLength={600}
              rows={3}
              required
            />
          </Field>

          <Field
            label="Konten lengkap"
            error={errors.content}
            hint="Tampil di section 'Tentang Layanan' pada halaman publik. Gunakan toolbar untuk format."
          >
            <RichTextEditor
              value={content}
              onChange={setContent}
              placeholder="Tulis penjelasan layanan, kapan harus konsultasi, apa saja yang dikerjakan…"
              disabled={submitting}
            />
          </Field>
        </section>

        <aside className={styles.col}>
          <h3 className={styles.sectionTitle}>Pilar &amp; Pengaturan</h3>

          <Field label="Pilar" error={errors.pilar} required>
            <select
              value={pilar}
              onChange={(e) => setPilar(e.target.value as Pilar)}
              className={styles.input}
              required
            >
              {PILARS.map((value) => (
                <option key={value} value={value}>
                  {PILAR_LABEL[value]}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Nama ikon Phosphor (opsional)"
            error={errors.iconName}
            hint="Contoh: Baby, FlowerLotus, UsersThree. PascalCase."
          >
            <input
              type="text"
              value={iconName}
              onChange={(e) => setIconName(e.target.value)}
              placeholder="FlowerLotus"
              className={styles.input}
              maxLength={60}
            />
          </Field>

          <Field label="Status">
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Aktif (tampil di publik)</span>
            </label>
          </Field>

          <Field label="Urutan tampil" hint="Angka kecil tampil duluan.">
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className={styles.input}
              min={0}
              max={999}
            />
          </Field>
        </aside>
      </div>

      <footer className={styles.footer}>
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => router.push('/admin/layanan')}
        >
          Batal
        </Button>
        <Button type="submit" variant="primary" size="md" disabled={submitting}>
          <FloppyDisk weight="regular" />
          {submitting
            ? 'Menyimpan…'
            : mode === 'create'
              ? 'Tambah Layanan'
              : 'Simpan Perubahan'}
        </Button>
      </footer>
    </form>
  )
}

interface FieldComponentProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: React.ReactNode
}

function Field({ label, hint, error, required, children }: FieldComponentProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}
        {required ? <span className={styles.required} aria-hidden> *</span> : null}
      </label>
      {children}
      {error ? <p className={styles.errorMsg}>{error}</p> : null}
      {hint && !error ? <p className={styles.hint}>{hint}</p> : null}
    </div>
  )
}
