'use client'

import {
  useState,
  useTransition,
  type FormEvent,
} from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ArticleCategory } from '@prisma/client'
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
import { RichTextEditor } from '@/components/admin/RichTextEditor'
import { useAdminFormSubmit } from '@/lib/hooks/useAdminFormSubmit'
import { useImageUpload } from '@/lib/hooks/useImageUpload'
import { slugify } from '@/lib/utils'
import styles from '@/styles/components/admin/DoctorForm.module.css'

export interface BlogFormInitial {
  slug: string
  title: string
  excerpt: string
  content: string
  coverUrl: string | null
  category: ArticleCategory
  isPublished: boolean
  publishedAt: string | null // YYYY-MM-DD or null
  /** Slug awal sebelum di-edit — dipakai untuk PATCH URL. */
  originalSlug?: string
}

interface BlogFormProps {
  initial: BlogFormInitial
  mode: 'create' | 'edit'
}

const CATEGORY_LABEL: Record<ArticleCategory, string> = {
  KEHAMILAN: 'Kehamilan',
  ANAK: 'Anak',
  NUTRISI: 'Nutrisi',
  BEAUTY: 'Beauty',
  WELLNESS: 'Wellness',
  PARENTING: 'Parenting',
}

const CATEGORIES = Object.values(ArticleCategory)

function toDateInputValue(value: string | Date | null): string {
  if (!value) return ''
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return ''
  const yyyy = date.getUTCFullYear()
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(date.getUTCDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function BlogForm({ initial, mode }: BlogFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [title, setTitle] = useState(initial.title)
  const [slug, setSlug] = useState(initial.slug)
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')
  const [excerpt, setExcerpt] = useState(initial.excerpt)
  const [content, setContent] = useState(initial.content)
  const [coverUrl, setCoverUrl] = useState<string | null>(initial.coverUrl)
  const [category, setCategory] = useState<ArticleCategory>(initial.category)
  const [isPublished, setIsPublished] = useState(initial.isPublished)
  const [publishedAt, setPublishedAt] = useState(toDateInputValue(initial.publishedAt))

  const {
    submitting,
    formError,
    fieldErrors: errors,
    success,
    setSubmitting,
    setFormError,
    clearFieldError,
    submit,
  } = useAdminFormSubmit<{ slug: string }>({
    defaultErrorMessage: 'Gagal menyimpan artikel.',
  })

  const { uploading, fileInputRef, openPicker, uploadFromEvent } = useImageUpload({
    folder: 'articles',
    onSuccess: setCoverUrl,
    onError: setFormError,
    onBeforeUpload: () => {
      setFormError(null)
      clearFieldError('coverUrl')
    },
  })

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

    const payload = {
      slug,
      title,
      excerpt,
      content,
      coverUrl,
      category,
      isPublished,
      publishedAt: publishedAt || null,
    }

    const targetSlug = mode === 'create' ? null : initial.originalSlug ?? initial.slug
    const result = await submit({
      url: mode === 'create' ? '/api/blog' : `/api/blog/${targetSlug}`,
      method: mode === 'create' ? 'POST' : 'PATCH',
      body: payload,
    })
    if (!result.ok) return

    if (mode === 'create') {
      startTransition(() => router.push('/admin/blog'))
    } else if (result.data?.slug && result.data.slug !== targetSlug) {
      // Slug berubah → redirect ke URL slug yang baru
      startTransition(() => router.replace(`/admin/blog/${result.data!.slug}`))
      setSubmitting(false)
    } else {
      startTransition(() => router.refresh())
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <FormHeader
        backHref="/admin/blog"
        eyebrow={mode === 'create' ? 'Artikel Baru' : 'Edit Artikel'}
        title={mode === 'create' ? 'Tulis Artikel' : title || 'Edit Artikel'}
      />
      <FormAlerts formError={formError} success={success} />

      <div className={styles.grid}>
        <section className={styles.col}>
          <h3 className={styles.sectionTitle}>Konten</h3>

          <FormField label="Judul artikel" error={errors.title} required>
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Persiapan Kunjungan Obgyn Pertama"
              className={styles.input}
              maxLength={180}
              required
            />
          </FormField>

          <FormField
            label="Slug URL"
            error={errors.slug}
            required
            hint="Otomatis dari judul. Bisa di-edit. Akan menjadi /blog/[slug]."
          >
            <input
              type="text"
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              placeholder="persiapan-kunjungan-obgyn-pertama"
              className={styles.input}
              maxLength={160}
              required
            />
          </FormField>

          <FormField
            label="Ringkasan (excerpt)"
            error={errors.excerpt}
            required
            hint="Tampil di kartu artikel dan meta description. Maks 400 karakter."
          >
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Hal sederhana yang bisa disiapkan sebelum konsultasi…"
              className={styles.textarea}
              maxLength={400}
              rows={3}
              required
            />
          </FormField>

          <FormField label="Konten artikel" error={errors.content} required hint="Gunakan toolbar untuk format. Italic dinonaktifkan.">
            <RichTextEditor
              value={content}
              onChange={setContent}
              placeholder="Tulis paragraf pembuka di sini…"
              disabled={submitting || uploading}
            />
          </FormField>
        </section>

        <aside className={styles.col}>
          <h3 className={styles.sectionTitle}>Cover, Kategori &amp; Publikasi</h3>

          <div className={styles.photoBlock}>
            <div className={styles.photoPreview}>
              {coverUrl ? (
                <Image
                  src={coverUrl}
                  alt="Preview cover artikel"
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
                {coverUrl ? 'Ganti Cover' : 'Unggah Cover'}
              </button>
              {coverUrl ? (
                <button
                  type="button"
                  onClick={() => setCoverUrl(null)}
                  disabled={uploading || submitting}
                  className={styles.btnGhost}
                >
                  <Trash weight="regular" />
                  Hapus
                </button>
              ) : null}
            </div>
            <p className={styles.hint}>JPG/PNG/WebP/AVIF, maks 5 MB. Aspek 16:9 disarankan.</p>
          </div>

          <FormField label="Kategori" error={errors.category} required>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ArticleCategory)}
              className={styles.input}
              required
            >
              {CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {CATEGORY_LABEL[value]}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Status">
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Publish (tampil di /blog publik)</span>
            </label>
          </FormField>

          <FormField
            label="Tanggal publikasi (opsional)"
            error={errors.publishedAt}
            hint="Kosongkan untuk pakai tanggal hari ini saat dipublish pertama kali."
          >
            <input
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className={styles.input}
            />
          </FormField>
        </aside>
      </div>

      <footer className={styles.footer}>
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => router.push('/admin/blog')}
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
              ? 'Tambah Artikel'
              : 'Simpan Perubahan'}
        </Button>
      </footer>
    </form>
  )
}

