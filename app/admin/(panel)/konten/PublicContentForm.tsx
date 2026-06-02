'use client'

import { useMemo, useRef, useState, useTransition, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { FloppyDisk, ImageSquare, Spinner, Trash, UploadSimple } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { FormAlerts } from '@/components/admin/FormAlerts'
import { FormField } from '@/components/admin/FormField'
import { PUBLIC_CONTENT_SECTIONS, type PublicContentField, type PublicSiteContent } from '@/lib/public-content/defaults'
import { useApiFormSubmit } from '@/lib/hooks/useApiFormSubmit'
import { useImageUpload } from '@/lib/hooks/useImageUpload'
import { cn } from '@/lib/utils'
import formStyles from '@/styles/components/admin/DoctorForm.module.css'
import styles from '@/styles/components/admin/AboutForm.module.css'

type DraftContent = Record<string, unknown>

interface PublicContentFormProps {
  initial: PublicSiteContent
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function pathParts(path: string): Array<string | number> {
  return path.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part))
}

function getByPath(source: unknown, path: string): unknown {
  let current = source
  for (const part of pathParts(path)) {
    if (current == null) return undefined
    current = (current as Record<string | number, unknown>)[part]
  }
  return current
}

function setByPath(source: DraftContent, path: string, value: unknown): DraftContent {
  const next = clone(source)
  const parts = pathParts(path)
  let current: Record<string | number, unknown> = next

  parts.forEach((part, index) => {
    if (index === parts.length - 1) {
      current[part] = value
      return
    }
    const existing = current[part]
    if (existing && typeof existing === 'object') {
      current = existing as Record<string | number, unknown>
      return
    }
    const created = (typeof parts[index + 1] === 'number' ? [] : {}) as Record<string | number, unknown>
    current[part] = created
    current = created
  })

  return next
}

function fieldValueToText(value: unknown, field: PublicContentField): string {
  if (field.type === 'lines') {
    return Array.isArray(value) ? value.map(String).join('\n') : ''
  }
  if (field.type === 'json') {
    return JSON.stringify(value ?? null, null, 2)
  }
  return typeof value === 'string' ? value : ''
}

function textToFieldValue(text: string, field: PublicContentField): unknown {
  if (field.type === 'lines') {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  }
  return text
}

export function PublicContentForm({ initial }: PublicContentFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const uploadTargetRef = useRef<PublicContentField | null>(null)
  const [uploadTargetPath, setUploadTargetPath] = useState<string | null>(null)
  const [content, setContent] = useState<DraftContent>(() => clone(initial) as unknown as DraftContent)
  const [jsonDrafts, setJsonDrafts] = useState<Record<string, string>>(() => {
    const drafts: Record<string, string> = {}
    for (const section of PUBLIC_CONTENT_SECTIONS) {
      for (const field of section.fields) {
        if (field.type === 'json') {
          drafts[field.path] = fieldValueToText(getByPath(initial, field.path), field)
        }
      }
    }
    return drafts
  })
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({})

  const {
    submitting,
    formError,
    fieldErrors,
    success,
    setSubmitting,
    setFormError,
    clearFieldError,
    submit,
  } = useApiFormSubmit<PublicSiteContent>({
    defaultErrorMessage: 'Gagal menyimpan konten publik.',
  })

  const {
    uploading,
    fileInputRef,
    openPicker,
    uploadFromEvent,
  } = useImageUpload({
    folder: 'public-content',
    onSuccess: (url) => {
      const target = uploadTargetRef.current
      if (!target) return
      updateField(target, url)
      setUploadTargetPath(null)
    },
    onError: setFormError,
    onBeforeUpload: () => {
      const target = uploadTargetRef.current
      if (target) clearFieldError(target.path)
      setFormError(null)
    },
  })

  const errors = useMemo(
    () => ({ ...fieldErrors, ...localErrors }),
    [fieldErrors, localErrors],
  )

  function updateField(field: PublicContentField, text: string) {
    setLocalErrors((prev) => {
      if (!(field.path in prev)) return prev
      const next = { ...prev }
      delete next[field.path]
      return next
    })

    if (field.type === 'json') {
      setJsonDrafts((prev) => ({ ...prev, [field.path]: text }))
      return
    }

    setContent((prev) => setByPath(prev, field.path, textToFieldValue(text, field)))
  }

  function openImagePicker(field: PublicContentField) {
    uploadTargetRef.current = field
    setUploadTargetPath(field.path)
    openPicker()
  }

  async function onImageSelected(event: ChangeEvent<HTMLInputElement>) {
    await uploadFromEvent(event)
    setUploadTargetPath(null)
  }

  function clearImageField(field: PublicContentField) {
    uploadTargetRef.current = null
    setUploadTargetPath(null)
    updateField(field, '')
    clearFieldError(field.path)
  }

  function buildPayload(): DraftContent | null {
    let payload = clone(content)
    const nextErrors: Record<string, string> = {}

    for (const [path, raw] of Object.entries(jsonDrafts)) {
      try {
        payload = setByPath(payload, path, JSON.parse(raw))
      } catch {
        nextErrors[path] = 'JSON tidak valid.'
      }
    }

    setLocalErrors(nextErrors)
    return Object.keys(nextErrors).length > 0 ? null : payload
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || uploading) return

    const payload = buildPayload()
    if (!payload) return

    const result = await submit({
      url: '/api/public-content',
      method: 'PATCH',
      body: { value: payload },
    })
    if (!result.ok) return

    if (result.data) {
      setContent(clone(result.data) as unknown as DraftContent)
      const drafts: Record<string, string> = {}
      for (const section of PUBLIC_CONTENT_SECTIONS) {
        for (const field of section.fields) {
          if (field.type === 'json') {
            drafts[field.path] = fieldValueToText(getByPath(result.data, field.path), field)
          }
        }
      }
      setJsonDrafts(drafts)
    }
    startTransition(() => router.refresh())
    setSubmitting(false)
  }

  return (
    <form className={formStyles.form} onSubmit={onSubmit} noValidate>
      <header className={formStyles.header}>
        <div className={formStyles.headerMeta}>
          <span className={formStyles.eyebrow}>Halaman Publik</span>
          <h2 className={formStyles.title}>Konten Publik</h2>
        </div>
      </header>

      <FormAlerts formError={formError} success={success} />

      <div className={styles.sections}>
        {PUBLIC_CONTENT_SECTIONS.map((section) => (
          <section key={section.id} className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <div className={styles.sectionEyebrow}>{section.eyebrow}</div>
                <h3 className={styles.sectionTitle}>{section.title}</h3>
              </div>
            </div>

            <div className={styles.row2}>
              {section.fields.map((field) => {
                const value = getByPath(content, field.path)
                const fieldText =
                  field.type === 'json'
                    ? jsonDrafts[field.path] ?? fieldValueToText(value, field)
                    : fieldValueToText(value, field)
                const multiline = field.type === 'textarea' || field.type === 'lines' || field.type === 'json'
                const isImage = field.type === 'image'
                const isUploadingThis = uploading && uploadTargetPath === field.path

                return (
                  <div
                    key={field.path}
                    className={cn(isImage && styles.imageField)}
                  >
                    <FormField
                      label={field.label}
                      hint={field.hint}
                      error={errors[field.path]}
                    >
                      {isImage ? (
                        <div className={styles.imageControl}>
                          <div className={styles.imagePreview}>
                            {fieldText ? (
                              <Image
                                src={fieldText}
                                alt={`Preview ${field.label}`}
                                fill
                                sizes="(max-width: 720px) 100vw, 520px"
                                className={styles.imagePreviewImg}
                              />
                            ) : (
                              <ImageSquare weight="regular" className={styles.imagePlaceholder} />
                            )}
                            {isUploadingThis ? (
                              <div className={styles.imageOverlay}>
                                <Spinner weight="regular" />
                                <span>Mengunggah...</span>
                              </div>
                            ) : null}
                          </div>

                          <div className={styles.imageActions}>
                            <button
                              type="button"
                              onClick={() => openImagePicker(field)}
                              disabled={submitting || uploading}
                              className={formStyles.btnSecondary}
                            >
                              <UploadSimple weight="regular" />
                              {fieldText ? 'Ganti Foto' : 'Unggah Foto'}
                            </button>
                            {fieldText ? (
                              <button
                                type="button"
                                onClick={() => clearImageField(field)}
                                disabled={submitting || uploading}
                                className={formStyles.btnGhost}
                              >
                                <Trash weight="regular" />
                                Hapus
                              </button>
                            ) : null}
                          </div>

                          <input
                            type="text"
                            value={fieldText}
                            onChange={(e) => updateField(field, e.target.value)}
                            className={formStyles.input}
                            maxLength={field.maxLength}
                            placeholder="/images/namafile.webp atau URL hasil upload"
                          />
                          <p className={formStyles.hint}>JPG/PNG/WebP/AVIF, maks 5 MB. URL masih bisa diisi manual bila perlu.</p>
                        </div>
                      ) : multiline ? (
                        <textarea
                          value={fieldText}
                          onChange={(e) => updateField(field, e.target.value)}
                          className={formStyles.textarea}
                          rows={field.rows ?? (field.type === 'lines' ? 5 : 3)}
                          maxLength={field.maxLength}
                          spellCheck={field.type !== 'json'}
                        />
                      ) : (
                        <input
                          type="text"
                          value={fieldText}
                          onChange={(e) => updateField(field, e.target.value)}
                          className={formStyles.input}
                          maxLength={field.maxLength}
                        />
                      )}
                    </FormField>
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      <footer className={formStyles.footer}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
          onChange={onImageSelected}
          className={formStyles.fileInput}
          aria-hidden
        />

        <Button type="submit" variant="primary" size="md" disabled={submitting || uploading}>
          <FloppyDisk weight="regular" />
          {submitting ? 'Menyimpan...' : uploading ? 'Mengunggah...' : 'Simpan Konten Publik'}
        </Button>
      </footer>
    </form>
  )
}
