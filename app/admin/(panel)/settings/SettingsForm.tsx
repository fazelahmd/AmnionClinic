'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { SettingKey } from '@prisma/client'
import {
  CheckCircle,
  FloppyDisk,
  WarningCircle,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import styles from '@/styles/components/admin/DoctorForm.module.css'

export type SettingsMap = Partial<Record<SettingKey, string>>

interface SettingsFormProps {
  initial: SettingsMap
}

interface FieldSpec {
  key: SettingKey
  label: string
  hint?: string
  placeholder?: string
  type?: 'text' | 'tel' | 'email' | 'url' | 'textarea'
  maxLength?: number
}

interface FieldGroup {
  title: string
  fields: FieldSpec[]
}

const GROUPS: FieldGroup[] = [
  {
    title: 'Identitas Klinik',
    fields: [
      {
        key: SettingKey.clinic_name,
        label: 'Nama klinik',
        placeholder: 'Amnion Clinic',
        maxLength: 120,
      },
      {
        key: SettingKey.address,
        label: 'Alamat lengkap',
        placeholder: 'Park 8 Boulevard, Bintaro Sektor 9, Tangerang Selatan',
        type: 'textarea',
        maxLength: 400,
      },
    ],
  },
  {
    title: 'Kontak',
    fields: [
      {
        key: SettingKey.whatsapp_number,
        label: 'Nomor WhatsApp',
        hint: 'Format internasional tanpa +: 6287778108320',
        placeholder: '6287778108320',
        type: 'tel',
        maxLength: 24,
      },
      {
        key: SettingKey.phone_number,
        label: 'Nomor telepon (display)',
        hint: 'Format yang ditampilkan ke pasien: 0877-7810-8320',
        placeholder: '0877-7810-8320',
        maxLength: 32,
      },
      {
        key: SettingKey.email,
        label: 'Email kontak',
        placeholder: 'halo@amnionclinic.com',
        type: 'email',
        maxLength: 160,
      },
    ],
  },
  {
    title: 'Jam Operasional',
    fields: [
      {
        key: SettingKey.hours_weekday,
        label: 'Jam Senin–Jumat',
        placeholder: 'Senin–Jumat 09.00–21.00',
        maxLength: 80,
      },
      {
        key: SettingKey.hours_weekend,
        label: 'Jam Sabtu–Minggu',
        placeholder: 'Sabtu–Minggu 09.00–15.00',
        maxLength: 80,
      },
    ],
  },
  {
    title: 'Sosial Media & Lokasi',
    fields: [
      {
        key: SettingKey.instagram_url,
        label: 'Instagram URL',
        placeholder: 'https://instagram.com/amnion.clinic',
        type: 'url',
        maxLength: 240,
      },
      {
        key: SettingKey.maps_link,
        label: 'Google Maps link',
        hint: 'URL share dari Google Maps — dipakai di tombol "Buka di Maps".',
        placeholder: 'https://maps.google.com/?q=…',
        type: 'url',
        maxLength: 400,
      },
      {
        key: SettingKey.maps_embed_url,
        label: 'Google Maps embed',
        hint: 'Boleh paste full kode <iframe …> dari Google Maps — sistem otomatis ambil URL-nya. Atau paste URL src-nya saja. Opsional.',
        placeholder: '<iframe src="https://www.google.com/maps/embed?pb=…">…</iframe>',
        type: 'text',
        maxLength: 1500,
      },
    ],
  },
]

const ALL_KEYS = GROUPS.flatMap((g) => g.fields.map((f) => f.key))

function buildState(initial: SettingsMap): Record<SettingKey, string> {
  const state = {} as Record<SettingKey, string>
  for (const key of ALL_KEYS) {
    state[key] = initial[key] ?? ''
  }
  return state
}

export function SettingsForm({ initial }: SettingsFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [values, setValues] = useState<Record<SettingKey, string>>(() => buildState(initial))
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  function update(key: SettingKey, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setFormError(null)
    setSuccess(null)
    setErrors({})

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const json = (await res.json().catch(() => ({}))) as {
        error?: string
        errors?: Record<string, string>
        data?: SettingsMap
        message?: string
      }
      if (!res.ok) {
        setFormError(json.error ?? 'Gagal menyimpan pengaturan.')
        if (json.errors) setErrors(json.errors)
        setSubmitting(false)
        return
      }

      setSuccess(json.message ?? 'Tersimpan.')
      if (json.data) {
        setValues(buildState(json.data))
      }
      startTransition(() => router.refresh())
      setSubmitting(false)
    } catch {
      setFormError('Tidak dapat menghubungi server.')
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <header className={styles.header}>
        <div className={styles.headerMeta}>
          <span className={styles.eyebrow}>Pengaturan</span>
          <h2 className={styles.title}>Pengaturan Klinik</h2>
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s5)' }}>
        {GROUPS.map((group) => (
          <section key={group.title} className={styles.col}>
            <h3 className={styles.sectionTitle}>{group.title}</h3>
            {group.fields.map((field) => (
              <Field
                key={field.key}
                label={field.label}
                hint={field.hint}
                error={errors[field.key]}
              >
                {field.type === 'textarea' ? (
                  <textarea
                    value={values[field.key]}
                    onChange={(e) => update(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className={styles.textarea}
                    maxLength={field.maxLength}
                    rows={3}
                  />
                ) : (
                  <input
                    type={field.type ?? 'text'}
                    value={values[field.key]}
                    onChange={(e) => update(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className={styles.input}
                    maxLength={field.maxLength}
                  />
                )}
              </Field>
            ))}
          </section>
        ))}
      </div>

      <footer className={styles.footer}>
        <Button type="submit" variant="primary" size="md" disabled={submitting}>
          <FloppyDisk weight="regular" />
          {submitting ? 'Menyimpan…' : 'Simpan Pengaturan'}
        </Button>
      </footer>
    </form>
  )
}

interface FieldComponentProps {
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
}

function Field({ label, hint, error, children }: FieldComponentProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      {children}
      {error ? <p className={styles.errorMsg}>{error}</p> : null}
      {hint && !error ? <p className={styles.hint}>{hint}</p> : null}
    </div>
  )
}
