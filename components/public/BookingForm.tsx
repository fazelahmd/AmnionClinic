'use client'

import { useState } from 'react'
import Image from 'next/image'
import { CheckCircle, Circle, PaperPlaneTilt, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { cn, whatsappUrl } from '@/lib/utils'
import styles from '@/styles/components/BookingForm.module.css'

const SERVICES = [
  { value: 'obgyn', label: 'Konsultasi Obgyn / USG' },
  { value: 'fetal-nipt', label: 'Fetal Medicine & NIPT' },
  { value: 'anak', label: 'Konsultasi Dokter Anak' },
  { value: 'psikologi', label: 'Psikologi Klinis' },
  { value: 'beauty', label: 'Beauty & Wellness' },
  { value: 'kelas', label: 'Kelas / Workshop' },
] as const

const PREF_TIME = [
  { value: 'pagi', label: 'Pagi (09.00–12.00)' },
  { value: 'siang', label: 'Siang (12.00–15.00)' },
  { value: 'sore', label: 'Sore (15.00–18.00)' },
  { value: 'malam', label: 'Malam (18.00–21.00)' },
] as const

interface FormErrors {
  name?: string
  phone?: string
  service?: string
}

function validate(name: string, phone: string, service: string): FormErrors {
  const errors: FormErrors = {}
  if (!name.trim() || name.trim().length < 2) {
    errors.name = 'Nama lengkap minimal 2 karakter.'
  }
  const phoneCleaned = phone.replace(/[^\d+]/g, '')
  if (!/^(\+?62|0)8\d{8,12}$/.test(phoneCleaned)) {
    errors.phone = 'Nomor WhatsApp tidak valid.'
  }
  if (!service) errors.service = 'Pilih salah satu layanan.'
  return errors
}

export function BookingForm() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [service, setService] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const [preferredTime, setPreferredTime] = useState('')
  const [notes, setNotes] = useState('')

  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER ?? '6287778108320'

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setServerError(null)

    const v = validate(name, phone, service)
    setErrors(v)
    if (Object.keys(v).length > 0) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          service,
          preferredDate: preferredDate || undefined,
          preferredTime: preferredTime || undefined,
          notes: notes.trim() || undefined,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? 'Gagal mengirim booking.')
      }
      setSubmitted(true)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengirim booking.'
      setServerError(message)
    } finally {
      setSubmitting(false)
    }
  }

  const waFallback = whatsappUrl(
    waNumber,
    `Halo Amnion Clinic, saya ${name || '...'} ingin membuat janji untuk layanan ${
      SERVICES.find((s) => s.value === service)?.label ?? '...'
    }.`,
  )

  return (
    <section className="section" id="booking">
      <div className="container">
        <div className={styles.split}>
          <div className={styles.img}>
            <Image
              src="/images/bed-view-ambience.webp"
              alt="Ruang pemeriksaan Amnion Clinic"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className={styles.imgOverlay} aria-hidden />
            <div className={styles.imgTag}>
              <Badge variant="ivory">
                <Circle weight="fill" style={{ fontSize: 8, color: 'var(--success)' }} />
                Slot tersedia hari ini
              </Badge>
              <Badge variant="ivory">By Appointment Only</Badge>
            </div>
            <div className={styles.imgCaption}>
              <div className={styles.imgCaptionEyebrow}>Jadwalkan Kunjungan</div>
              <h3 className={styles.imgCaptionTitle}>Mulai dari satu form sederhana.</h3>
            </div>
          </div>

          {submitted ? (
            <div className={styles.form}>
              <div className={styles.success}>
                <div className={styles.successIcon}>
                  <CheckCircle weight="fill" />
                </div>
                <h3 className={styles.successTitle}>Terima kasih, {name.split(' ')[0]}.</h3>
                <p className={styles.successBody}>
                  Booking Anda sudah kami terima. Tim klinik akan menghubungi Anda via WhatsApp
                  untuk konfirmasi jadwal dalam <strong>1×24 jam</strong>.
                </p>
                <Button
                  href={waFallback}
                  variant="whatsapp"
                  size="lg"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsappLogo weight="fill" />
                  Atau langsung WhatsApp
                </Button>
              </div>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.head}>
                <span className="eyebrow">Form Booking</span>
                <h3>Kami hubungi balik dalam 1×24 jam.</h3>
                <p>
                  Isi data singkat di bawah — staf klinik kami akan mengonfirmasi jadwal via
                  WhatsApp.
                </p>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="bf-name">
                    Nama Lengkap
                  </label>
                  <input
                    id="bf-name"
                    name="name"
                    className={cn(styles.input, errors.name && styles.error)}
                    placeholder="Nama Anda"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && <span className={styles.fieldError}>{errors.name}</span>}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="bf-phone">
                    Nomor WhatsApp
                  </label>
                  <input
                    id="bf-phone"
                    name="phone"
                    type="tel"
                    className={cn(styles.input, errors.phone && styles.error)}
                    placeholder="0812-xxxx-xxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                  />
                  {errors.phone && <span className={styles.fieldError}>{errors.phone}</span>}
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="bf-service">
                    Layanan
                  </label>
                  <select
                    id="bf-service"
                    name="service"
                    className={cn(styles.select, errors.service && styles.error)}
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    required
                    aria-invalid={Boolean(errors.service)}
                  >
                    <option value="">Pilih layanan…</option>
                    {SERVICES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  {errors.service && <span className={styles.fieldError}>{errors.service}</span>}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="bf-date">
                    Tanggal Preferensi
                  </label>
                  <input
                    id="bf-date"
                    name="preferredDate"
                    type="date"
                    className={styles.input}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="bf-time">
                    Waktu Preferensi
                  </label>
                  <select
                    id="bf-time"
                    name="preferredTime"
                    className={styles.select}
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                  >
                    <option value="">Fleksibel</option>
                    {PREF_TIME.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="bf-email">
                    Email <span className={styles.labelHint}>(opsional)</span>
                  </label>
                  <input
                    id="bf-email"
                    name="email"
                    type="email"
                    className={styles.input}
                    placeholder="email@anda.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="bf-notes">
                  Catatan untuk klinik <span className={styles.labelHint}>(opsional)</span>
                </label>
                <textarea
                  id="bf-notes"
                  name="notes"
                  className={styles.textarea}
                  placeholder="Ceritakan singkat keluhan atau kebutuhan Anda…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>

              {serverError && <span className={styles.fieldError}>{serverError}</span>}

              <div className={styles.actions}>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className={styles.actionsPrimary}
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  <PaperPlaneTilt weight="regular" />
                  {submitting ? 'Mengirim…' : 'Kirim Booking'}
                </Button>
                <Button
                  href={waFallback}
                  variant="whatsapp"
                  size="lg"
                  iconOnly
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Hubungi via WhatsApp"
                >
                  <WhatsappLogo weight="fill" />
                </Button>
              </div>

              <p className={styles.fineprint}>
                Dengan mengirim form, Anda menyetujui kami menyimpan data kontak untuk keperluan
                konfirmasi.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
