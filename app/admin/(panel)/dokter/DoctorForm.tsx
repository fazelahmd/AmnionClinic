'use client'

import {
  useMemo,
  useState,
  useTransition,
  type FormEvent,
} from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { DayOfWeek, Pilar, SpecType } from '@prisma/client'
import {
  FloppyDisk,
  Image as ImageIcon,
  Sparkle,
  Trash,
  UploadSimple,
  UserCircle,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { FormAlerts } from '@/components/admin/FormAlerts'
import { FormField } from '@/components/admin/FormField'
import { FormHeader } from '@/components/admin/FormHeader'
import { SPEC_CONFIG, SPEC_TYPES } from '@/lib/data/doctor-spec'
import { useApiFormSubmit } from '@/lib/hooks/useApiFormSubmit'
import { useImageUpload } from '@/lib/hooks/useImageUpload'
import { slugify } from '@/lib/utils'
import styles from '@/styles/components/admin/DoctorForm.module.css'

export interface DoctorFormInitial {
  id?: string
  slug: string
  name: string
  title: string
  specialization: string
  pilar: Pilar
  specType: SpecType
  bio: string
  photoUrl: string | null
  isActive: boolean
  displayOrder: number
  schedules: Array<{
    dayOfWeek: DayOfWeek
    timeStart: string
    timeEnd: string
    isAvailable: boolean
  }>
}

interface DoctorFormProps {
  initial: DoctorFormInitial
  mode: 'create' | 'edit'
}

interface ScheduleRowState {
  enabled: boolean
  times: string
  isAvailable: boolean
}

type SchedulesState = Record<DayOfWeek, ScheduleRowState>

const DAYS: Array<{ key: DayOfWeek; label: string }> = [
  { key: DayOfWeek.SENIN, label: 'Senin' },
  { key: DayOfWeek.SELASA, label: 'Selasa' },
  { key: DayOfWeek.RABU, label: 'Rabu' },
  { key: DayOfWeek.KAMIS, label: 'Kamis' },
  { key: DayOfWeek.JUMAT, label: "Jum'at" },
  { key: DayOfWeek.SABTU, label: 'Sabtu' },
  { key: DayOfWeek.MINGGU, label: 'Minggu' },
]

const PILAR_LABEL: Record<Pilar, string> = {
  KEHAMILAN: 'Kehamilan & Women',
  ANAK: 'Anak & Keluarga',
  BEAUTY_WELLNESS: 'Beauty & Wellness',
}

function scheduleTimesValue(schedule: DoctorFormInitial['schedules'][number]) {
  return schedule.timeEnd.trim()
    ? `${schedule.timeStart}, ${schedule.timeEnd}`
    : schedule.timeStart
}

function buildSchedulesState(
  initial: DoctorFormInitial['schedules'],
): SchedulesState {
  const state = {} as SchedulesState
  for (const { key } of DAYS) {
    const existing = initial.find((s) => s.dayOfWeek === key)
    state[key] = existing
      ? {
          enabled: true,
          times: scheduleTimesValue(existing),
          isAvailable: existing.isAvailable,
        }
      : { enabled: false, times: '09:00', isAvailable: true }
  }
  return state
}

export function DoctorForm({ initial, mode }: DoctorFormProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [name, setName] = useState(initial.name)
  const [slug, setSlug] = useState(initial.slug)
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')
  const [title, setTitle] = useState(initial.title)
  const [specialization, setSpecialization] = useState(initial.specialization)
  const [specType, setSpecType] = useState<SpecType>(initial.specType)
  const [bio, setBio] = useState(initial.bio)
  const [photoUrl, setPhotoUrl] = useState<string | null>(initial.photoUrl)
  const [isActive, setIsActive] = useState(initial.isActive)
  const [displayOrder, setDisplayOrder] = useState(String(initial.displayOrder))
  const [schedules, setSchedules] = useState<SchedulesState>(() =>
    buildSchedulesState(initial.schedules),
  )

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
    defaultErrorMessage: 'Gagal menyimpan dokter.',
  })

  const { uploading, fileInputRef, openPicker, uploadFromEvent } = useImageUpload({
    folder: 'doctors',
    onSuccess: setPhotoUrl,
    onError: setFormError,
    onBeforeUpload: () => {
      setFormError(null)
      clearFieldError('photoUrl')
    },
  })

  function onNameChange(v: string) {
    setName(v)
    if (!slugTouched) setSlug(slugify(v))
  }

  function onSlugChange(v: string) {
    setSlugTouched(true)
    setSlug(slugify(v))
  }

  function onSpecTypeChange(v: SpecType) {
    setSpecType(v)
    // Auto-fill gelar bila masih kosong, agar admin tidak harus mengetik ulang.
    if (!title.trim()) {
      setTitle(SPEC_CONFIG[v].suggestedTitle)
    }
  }

  const specConfig = SPEC_CONFIG[specType]
  const derivedPilar = specConfig.pilar

  function updateScheduleField(
    day: DayOfWeek,
    field: keyof ScheduleRowState,
    value: ScheduleRowState[keyof ScheduleRowState],
  ) {
    setSchedules((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value } as ScheduleRowState,
    }))
  }

  const activeSchedulesCount = useMemo(
    () => Object.values(schedules).filter((s) => s.enabled).length,
    [schedules],
  )

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || uploading) return

    const schedulesPayload = DAYS.filter(({ key }) => schedules[key].enabled).map(
      ({ key }) => ({
        dayOfWeek: key,
        times: schedules[key].times,
        isAvailable: schedules[key].isAvailable,
      }),
    )

    const payload = {
      name,
      slug,
      title,
      specialization,
      specType,
      bio,
      photoUrl,
      isActive,
      displayOrder: Number(displayOrder) || 0,
      schedules: schedulesPayload,
    }

    const result = await submit({
      url: mode === 'create' ? '/api/dokter' : `/api/dokter/${initial.id}`,
      method: mode === 'create' ? 'POST' : 'PATCH',
      body: payload,
    })
    if (!result.ok) return

    if (mode === 'create') {
      startTransition(() => router.push('/admin/dokter'))
    } else {
      startTransition(() => router.refresh())
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <FormHeader
        backHref="/admin/dokter"
        eyebrow={mode === 'create' ? 'Dokter Baru' : 'Edit Dokter'}
        title={mode === 'create' ? 'Tambah Dokter' : name || 'Edit Dokter'}
      />
      <FormAlerts formError={formError} success={success} />

      <div className={styles.grid}>
        <section className={styles.col}>
          <h3 className={styles.sectionTitle}>Informasi Dokter</h3>

          <FormField label="Nama lengkap" error={errors.name} required>
            <input
              type="text"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="dr. Charnaen Ibrahim"
              className={styles.input}
              maxLength={120}
              required
            />
          </FormField>

          <FormField label="Slug URL" error={errors.slug} required hint="Otomatis dari nama. Bisa di-edit.">
            <input
              type="text"
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              placeholder="charnaen-ibrahim"
              className={styles.input}
              maxLength={120}
              required
            />
          </FormField>

          <FormField
            label="Template Visual"
            error={errors.specType}
            required
            hint="Untuk pilar, tone, dan background card. Label kategori publik ditulis di field bawah."
          >
            <select
              value={specType}
              onChange={(e) => onSpecTypeChange(e.target.value as SpecType)}
              className={styles.input}
              required
            >
              {SPEC_TYPES.map((value) => (
                <option key={value} value={value}>
                  {SPEC_CONFIG[value].label}
                </option>
              ))}
            </select>
            <div className={`${styles.specHint} ${styles[`tone_${specConfig.tone}`]}`}>
              <Sparkle weight="fill" />
              <span>
                Pilar: <strong>{PILAR_LABEL[derivedPilar]}</strong> · Background:
                <code className={styles.specCode}>{specConfig.bgFile}</code>
              </span>
            </div>
          </FormField>

          <div className={styles.row2}>
            <FormField
              label="Gelar"
              error={errors.title}
              required
              hint={`Saran dari kategori: ${specConfig.suggestedTitle}`}
            >
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={specConfig.suggestedTitle}
                className={styles.input}
                maxLength={60}
                required
              />
            </FormField>

            <FormField
              label="Kategori Tampilan Publik"
              error={errors.specialization}
              required
              hint="Bebas diketik. Dipakai sebagai badge/kategori di kartu dan detail dokter."
            >
              <input
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="Dokter Kandungan / Konsultasi MPASI / Psikolog Anak"
                className={styles.input}
                maxLength={120}
                required
              />
            </FormField>
          </div>

          <FormField label="Bio singkat" error={errors.bio} required hint="Maks 4000 karakter">
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Dokter kandungan yang mendampingi pemeriksaan kehamilan…"
              className={styles.textarea}
              maxLength={4000}
              required
              rows={5}
            />
          </FormField>
        </section>

        <aside className={styles.col}>
          <h3 className={styles.sectionTitle}>Foto & Status</h3>

          <div className={styles.photoBlock}>
            <div className={styles.photoPreview}>
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt="Preview foto dokter"
                  fill
                  sizes="320px"
                  className={styles.photoImg}
                />
              ) : (
                <UserCircle weight="regular" className={styles.photoPlaceholder} />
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
              <span>Aktif (tampil di halaman publik)</span>
            </label>
          </FormField>

          <FormField label="Urutan Tampil" hint="Angka kecil tampil duluan.">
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

      <section className={styles.schedules}>
        <header className={styles.schedulesHead}>
          <div>
            <h3 className={styles.sectionTitle}>Jadwal Praktik</h3>
            <p className={styles.hint}>
              Centang hari aktif, lalu isi jam praktik atau rentang waktu dipisah koma.
              Contoh: 09:00, 10:30, 12:00, atau 09:00 - 11:00.
              <strong> {activeSchedulesCount}</strong> hari aktif.
            </p>
          </div>
        </header>

        <div className={styles.scheduleList}>
          {DAYS.map(({ key, label }) => {
            const row = schedules[key]
            const payloadIndex = DAYS.filter(({ key: dayKey }) => schedules[dayKey].enabled)
              .findIndex((day) => day.key === key)
            const error =
              payloadIndex >= 0
                ? errors[`schedules.${payloadIndex}.time`] ??
                  errors[`schedules.${payloadIndex}.dayOfWeek`]
                : undefined
            return (
              <div
                key={key}
                className={`${styles.scheduleRow} ${row.enabled ? styles.scheduleRowActive : ''}`}
              >
                <label className={styles.scheduleDay}>
                  <input
                    type="checkbox"
                    checked={row.enabled}
                    onChange={(e) => updateScheduleField(key, 'enabled', e.target.checked)}
                  />
                  <span>{label}</span>
                </label>

                <div className={styles.scheduleTimes}>
                  <input
                    type="text"
                    value={row.times}
                    onChange={(e) => updateScheduleField(key, 'times', e.target.value)}
                    disabled={!row.enabled}
                    className={styles.input}
                    placeholder="09:00, 10:30 atau 09:00 - 11:00"
                  />
                </div>

                <label className={styles.scheduleAvail}>
                  <input
                    type="checkbox"
                    checked={row.isAvailable}
                    onChange={(e) => updateScheduleField(key, 'isAvailable', e.target.checked)}
                    disabled={!row.enabled}
                  />
                  <span>Available untuk booking</span>
                </label>

                {error ? <p className={styles.scheduleError}>{error}</p> : null}
              </div>
            )
          })}
        </div>
      </section>

      <footer className={styles.footer}>
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => router.push('/admin/dokter')}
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
              ? 'Tambah Dokter'
              : 'Simpan Perubahan'}
        </Button>
      </footer>
    </form>
  )
}
