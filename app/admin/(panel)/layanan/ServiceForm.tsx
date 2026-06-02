'use client'

import { useState, useTransition, type ChangeEvent, type FormEvent, type RefObject } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Pilar } from '@prisma/client'
import {
  ArrowLeft,
  CheckCircle,
  FloppyDisk,
  Image as ImageIcon,
  ImageSquare,
  Trash,
  UploadSimple,
  WarningCircle,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { RichTextEditor } from '@/components/admin/RichTextEditor'
import { useImageUpload } from '@/lib/hooks/useImageUpload'
import { slugify } from '@/lib/utils'
import styles from '@/styles/components/admin/DoctorForm.module.css'

export interface ServiceFormInitial {
  slug: string
  pilar: Pilar
  title: string
  description: string
  content: string
  iconName: string
  heroImageUrl: string
  heroImageAlt: string
  facilityImageUrl: string
  facilityImageAlt: string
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
  const [heroImageUrl, setHeroImageUrl] = useState(initial.heroImageUrl)
  const [heroImageAlt, setHeroImageAlt] = useState(initial.heroImageAlt)
  const [facilityImageUrl, setFacilityImageUrl] = useState(initial.facilityImageUrl)
  const [facilityImageAlt, setFacilityImageAlt] = useState(initial.facilityImageAlt)
  const [isActive, setIsActive] = useState(initial.isActive)
  const [displayOrder, setDisplayOrder] = useState(String(initial.displayOrder))

  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  function clearImageError(field: string) {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const heroUpload = useImageUpload({
    folder: 'services',
    onSuccess: setHeroImageUrl,
    onError: setFormError,
    onBeforeUpload: () => {
      setFormError(null)
      clearImageError('heroImageUrl')
    },
  })

  const facilityUpload = useImageUpload({
    folder: 'services',
    onSuccess: setFacilityImageUrl,
    onError: setFormError,
    onBeforeUpload: () => {
      setFormError(null)
      clearImageError('facilityImageUrl')
    },
  })

  const uploading = heroUpload.uploading || facilityUpload.uploading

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
    if (submitting || uploading) return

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
      heroImageUrl: heroImageUrl || null,
      heroImageAlt: heroImageAlt || null,
      facilityImageUrl: facilityImageUrl || null,
      facilityImageAlt: facilityImageAlt || null,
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

          <ImageUploadField
            label="Foto hero layanan"
            hint="Tampil sebagai background /layanan/[slug] dan kartu layanan. JPG/PNG/WebP/AVIF, maks 5 MB."
            value={heroImageUrl}
            altValue={heroImageAlt}
            altLabel="Alt foto hero"
            previewAlt={heroImageAlt || title || 'Preview foto hero layanan'}
            uploading={heroUpload.uploading}
            submitting={submitting}
            fileInputRef={heroUpload.fileInputRef}
            openPicker={heroUpload.openPicker}
            uploadFromEvent={heroUpload.uploadFromEvent}
            onChange={setHeroImageUrl}
            onAltChange={setHeroImageAlt}
            error={errors.heroImageUrl}
          />

          <ImageUploadField
            label="Foto fasilitas"
            hint="Tampil di section fasilitas pada detail layanan untuk 3 pilar utama."
            value={facilityImageUrl}
            altValue={facilityImageAlt}
            altLabel="Alt foto fasilitas"
            previewAlt={facilityImageAlt || title || 'Preview foto fasilitas layanan'}
            uploading={facilityUpload.uploading}
            submitting={submitting}
            fileInputRef={facilityUpload.fileInputRef}
            openPicker={facilityUpload.openPicker}
            uploadFromEvent={facilityUpload.uploadFromEvent}
            onChange={setFacilityImageUrl}
            onAltChange={setFacilityImageAlt}
            error={errors.facilityImageUrl}
          />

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
        <Button type="submit" variant="primary" size="md" disabled={submitting || uploading}>
          <FloppyDisk weight="regular" />
          {submitting || uploading
            ? 'Menyimpan…'
            : mode === 'create'
              ? 'Tambah Layanan'
              : 'Simpan Perubahan'}
        </Button>
      </footer>
    </form>
  )
}

interface ImageUploadFieldProps {
  label: string
  hint: string
  value: string
  altValue: string
  altLabel: string
  previewAlt: string
  uploading: boolean
  submitting: boolean
  fileInputRef: RefObject<HTMLInputElement>
  openPicker: () => void
  uploadFromEvent: (event: ChangeEvent<HTMLInputElement>) => Promise<string | null>
  onChange: (value: string) => void
  onAltChange: (value: string) => void
  error?: string
}

function ImageUploadField({
  label,
  hint,
  value,
  altValue,
  altLabel,
  previewAlt,
  uploading,
  submitting,
  fileInputRef,
  openPicker,
  uploadFromEvent,
  onChange,
  onAltChange,
  error,
}: ImageUploadFieldProps) {
  return (
    <FormFieldLike label={label} error={error} hint={hint}>
      <div className={styles.photoBlock}>
        <div className={styles.photoPreview}>
          {value ? (
            <Image
              src={value}
              alt={previewAlt}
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
            {value ? 'Ganti Foto' : 'Unggah Foto'}
          </button>
          {value ? (
            <button
              type="button"
              onClick={() => onChange('')}
              disabled={uploading || submitting}
              className={styles.btnGhost}
            >
              <Trash weight="regular" />
              Hapus
            </button>
          ) : null}
        </div>

        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="/images/namafile.webp atau URL hasil upload"
          className={styles.input}
          maxLength={500}
        />
        <textarea
          value={altValue}
          onChange={(event) => onAltChange(event.target.value)}
          placeholder={altLabel}
          className={styles.textarea}
          maxLength={220}
          rows={2}
        />
      </div>
    </FormFieldLike>
  )
}

function FormFieldLike({
  label,
  hint,
  error,
  children,
}: FieldComponentProps) {
  return (
    <div className={styles.field}>
      <div className={styles.label}>{label}</div>
      {children}
      {error ? <p className={styles.errorMsg}>{error}</p> : null}
      {hint && !error ? <p className={styles.hint}>{hint}</p> : null}
    </div>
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
