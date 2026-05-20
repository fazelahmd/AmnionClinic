import type { Metadata } from 'next'
import Link from 'next/link'
import { BookingStatus, Prisma } from '@prisma/client'
import {
  ArrowRight,
  CalendarBlank,
  MagnifyingGlass,
} from '@phosphor-icons/react/dist/ssr'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { BookingSearchForm } from './BookingSearchForm'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'
import styles from '@/styles/components/admin/AdminBooking.module.css'

export const metadata: Metadata = {
  title: 'Booking · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams?: {
    status?: string
    q?: string
  }
}

interface BookingRow {
  id: string
  name: string
  phone: string
  email: string | null
  service: string
  preferredDate: Date | null
  preferredTime: string | null
  status: BookingStatus
  createdAt: Date
}

interface PageData {
  rows: BookingRow[]
  total: number
  counts: Record<BookingStatus | 'ALL', number>
  dbAvailable: boolean
}

const FILTER_OPTIONS: Array<{ key: 'ALL' | BookingStatus; label: string }> = [
  { key: 'ALL', label: 'Semua' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'REJECTED', label: 'Rejected' },
  { key: 'COMPLETED', label: 'Completed' },
]

const VALID_STATUS = new Set<string>(Object.values(BookingStatus))

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

function fmtDate(d: Date | null) {
  if (!d) return '—'
  return dateFormatter.format(d)
}

function parseStatus(raw: string | undefined): BookingStatus | null {
  if (!raw) return null
  const upper = raw.toUpperCase()
  return VALID_STATUS.has(upper) ? (upper as BookingStatus) : null
}

function buildQuery(params: { status?: string | null; q?: string }) {
  const search = new URLSearchParams()
  if (params.status) search.set('status', params.status)
  if (params.q) search.set('q', params.q)
  const str = search.toString()
  return str ? `?${str}` : ''
}

async function loadData(status: BookingStatus | null, q: string): Promise<PageData> {
  const empty: PageData = {
    rows: [],
    total: 0,
    counts: { ALL: 0, PENDING: 0, CONFIRMED: 0, REJECTED: 0, COMPLETED: 0 },
    dbAvailable: false,
  }

  try {
    const prisma = getPrisma()
    const where: Prisma.BookingWhereInput = {}
    if (status) where.status = status
    if (q.length >= 2) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q } },
        { service: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [rows, total, all, pending, confirmed, rejected, completed] =
      await Promise.all([
        prisma.booking.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          take: 100,
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            service: true,
            preferredDate: true,
            preferredTime: true,
            status: true,
            createdAt: true,
          },
        }),
        prisma.booking.count({ where }),
        prisma.booking.count(),
        prisma.booking.count({ where: { status: 'PENDING' } }),
        prisma.booking.count({ where: { status: 'CONFIRMED' } }),
        prisma.booking.count({ where: { status: 'REJECTED' } }),
        prisma.booking.count({ where: { status: 'COMPLETED' } }),
      ])

    return {
      rows,
      total,
      counts: {
        ALL: all,
        PENDING: pending,
        CONFIRMED: confirmed,
        REJECTED: rejected,
        COMPLETED: completed,
      },
      dbAvailable: true,
    }
  } catch {
    return empty
  }
}

export default async function AdminBookingListPage({ searchParams }: PageProps) {
  const status = parseStatus(searchParams?.status)
  const q = sanitizeText(searchParams?.q, { maxLength: 80 })
  const data = await loadData(status, q)
  const activeKey: 'ALL' | BookingStatus = status ?? 'ALL'
  const showingFiltered = data.total !== data.counts.ALL

  return (
    <>
      {!data.dbAvailable ? (
        <div className={dashStyles.dbWarning} role="status">
          <strong>Database belum terhubung.</strong> Periksa <code>DATABASE_URL</code>{' '}
          di <code>.env.local</code>.
        </div>
      ) : null}

      <section className={styles.toolbar}>
        <div className={styles.filterRow}>
          {FILTER_OPTIONS.map((opt) => {
            const href = `/admin/booking${buildQuery({
              status: opt.key === 'ALL' ? null : opt.key,
              q,
            })}`
            const active = activeKey === opt.key
            return (
              <Link
                key={opt.key}
                href={href}
                className={`${styles.chip} ${active ? styles.chipActive : ''}`}
              >
                <span>{opt.label}</span>
                <span className={styles.chipCount}>{data.counts[opt.key]}</span>
              </Link>
            )
          })}
        </div>

        <BookingSearchForm defaultValue={q} status={status ?? undefined} />
      </section>

      {showingFiltered ? (
        <p className={styles.summary}>
          Menampilkan <strong>{data.total}</strong> hasil
          {status ? <> · status <strong>{status}</strong></> : null}
          {q ? <> · pencarian “{q}”</> : null}
        </p>
      ) : null}

      <section className={dashStyles.tableWrap}>
        {data.rows.length === 0 ? (
          <div className={dashStyles.empty}>
            <CalendarBlank weight="regular" size={32} />
            <p>
              {data.dbAvailable
                ? 'Belum ada booking yang cocok dengan filter ini.'
                : 'Tidak dapat memuat data booking.'}
            </p>
          </div>
        ) : (
          <table className={dashStyles.table}>
            <thead>
              <tr>
                <th>Pasien</th>
                <th>Layanan</th>
                <th>Tgl Preferensi</th>
                <th>Masuk</th>
                <th>Status</th>
                <th aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {data.rows.map((b) => (
                <tr key={b.id}>
                  <td>
                    <div className={dashStyles.nameCell}>
                      <span className={dashStyles.name}>{b.name}</span>
                      <span className={dashStyles.phone}>{b.phone}</span>
                    </div>
                  </td>
                  <td>{b.service}</td>
                  <td>
                    <div className={dashStyles.dateCell}>
                      <span>{fmtDate(b.preferredDate)}</span>
                      {b.preferredTime ? (
                        <span className={dashStyles.dim}>{b.preferredTime}</span>
                      ) : null}
                    </div>
                  </td>
                  <td>{fmtDate(b.createdAt)}</td>
                  <td>
                    <StatusBadge status={b.status} />
                  </td>
                  <td className={styles.rowAction}>
                    <Link href={`/admin/booking/${b.id}`} className={styles.detailLink}>
                      Detail
                      <ArrowRight weight="regular" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <p className={styles.note}>
        <MagnifyingGlass weight="regular" />
        Maksimum menampilkan 100 booking terbaru per filter. Gunakan pencarian
        untuk menyempitkan hasil.
      </p>
    </>
  )
}
