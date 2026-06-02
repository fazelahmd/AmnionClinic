import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  CalendarBlank,
  Clock,
  Envelope,
  IdentificationCard,
  NotePencil,
  Phone,
  Stethoscope,
} from '@phosphor-icons/react/dist/ssr'
import { getPrisma } from '@/lib/db'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { BookingActions } from './BookingActions'
import styles from '@/styles/components/admin/BookingDetail.module.css'

export const metadata: Metadata = {
  title: 'Detail Booking · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  params: { id: string }
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function fmtDate(d: Date | null) {
  if (!d) return '—'
  return dateFormatter.format(d)
}

function fmtDateTime(d: Date | null) {
  if (!d) return '—'
  return dateTimeFormatter.format(d)
}

async function loadBooking(id: string) {
  try {
    const prisma = getPrisma()
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        service: true,
        doctorId: true,
        preferredDate: true,
        preferredTime: true,
        notes: true,
        status: true,
        adminNotes: true,
        createdAt: true,
        updatedAt: true,
      },
    })
    if (!booking) return null

    let doctor: { name: string; title: string } | null = null
    if (booking.doctorId) {
      doctor = await prisma.doctor.findFirst({
        where: {
          OR: [{ id: booking.doctorId }, { slug: booking.doctorId }],
        },
        select: { name: true, title: true },
      })
    }

    return { booking, doctor }
  } catch {
    return null
  }
}

export default async function BookingDetailPage({ params }: PageProps) {
  const data = await loadBooking(params.id)
  if (!data) notFound()
  const { booking, doctor } = data

  return (
    <>
      <div className={styles.backRow}>
        <Link href="/admin/booking" className={styles.backLink}>
          <ArrowLeft weight="regular" />
          Kembali ke daftar booking
        </Link>
      </div>

      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.eyebrow}>Booking #{booking.id.slice(0, 8)}</span>
          <h2 className={styles.title}>{booking.name}</h2>
          <p className={styles.subtitle}>
            {booking.service}
            {doctor ? <> · {doctor.name}, {doctor.title}</> : null}
          </p>
        </div>
        <div className={styles.headerRight}>
          <StatusBadge status={booking.status} size="md" />
          <span className={styles.timestamp}>
            Masuk {fmtDateTime(booking.createdAt)}
          </span>
        </div>
      </header>

      <div className={styles.grid}>
        <section className={styles.info}>
          <h3 className={styles.sectionTitle}>Detail Booking</h3>

          <dl className={styles.dl}>
            <Field icon={<IdentificationCard weight="regular" />} label="Nama lengkap">
              {booking.name}
            </Field>
            <Field icon={<Phone weight="regular" />} label="Nomor WhatsApp">
              {booking.phone}
            </Field>
            <Field icon={<Envelope weight="regular" />} label="Email">
              {booking.email ?? <span className={styles.dim}>—</span>}
            </Field>
            <Field icon={<Stethoscope weight="regular" />} label="Layanan">
              {booking.service}
            </Field>
            <Field icon={<Stethoscope weight="regular" />} label="Dokter">
              {doctor ? (
                <>
                  {doctor.name} <span className={styles.dim}>· {doctor.title}</span>
                </>
              ) : (
                <span className={styles.dim}>Belum ditentukan</span>
              )}
            </Field>
            <Field icon={<CalendarBlank weight="regular" />} label="Tanggal preferensi">
              {fmtDate(booking.preferredDate)}
            </Field>
            <Field icon={<Clock weight="regular" />} label="Waktu preferensi">
              {booking.preferredTime ?? <span className={styles.dim}>—</span>}
            </Field>
            <Field icon={<NotePencil weight="regular" />} label="Catatan pasien" wide>
              {booking.notes ? (
                <p className={styles.notes}>{booking.notes}</p>
              ) : (
                <span className={styles.dim}>Tidak ada catatan.</span>
              )}
            </Field>
          </dl>
        </section>

        <BookingActions
          bookingId={booking.id}
          initialStatus={booking.status}
          initialAdminNotes={booking.adminNotes ?? ''}
          patientName={booking.name}
          patientPhone={booking.phone}
          service={booking.service}
        />
      </div>
    </>
  )
}

interface FieldProps {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
  wide?: boolean
}

function Field({ icon, label, children, wide }: FieldProps) {
  return (
    <div className={wide ? styles.fieldWide : styles.field}>
      <dt className={styles.fieldLabel}>
        <span className={styles.fieldIcon}>{icon}</span>
        {label}
      </dt>
      <dd className={styles.fieldValue}>{children}</dd>
    </div>
  )
}
