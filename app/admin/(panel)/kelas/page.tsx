import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import type { Prisma } from '@prisma/client'
import {
  CalendarBlank,
  Clock,
  ImageSquare,
  Plus,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'
import { Button } from '@/components/ui/Button'
import { formatRupiah } from '@/lib/utils'
import { ClassListItem } from './ClassListItem'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'
import bookingStyles from '@/styles/components/admin/AdminBooking.module.css'
import styles from '@/styles/components/admin/AdminKelas.module.css'

export const metadata: Metadata = {
  title: 'Kelas · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams?: { active?: string; q?: string }
}

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

const FILTER_KEYS: ActiveFilter[] = ['ALL', 'ACTIVE', 'INACTIVE']
const FILTER_LABEL: Record<ActiveFilter, string> = {
  ALL: 'Semua',
  ACTIVE: 'Aktif',
  INACTIVE: 'Nonaktif',
}

function buildQuery(params: { active?: string | null; q?: string }) {
  const sp = new URLSearchParams()
  if (params.active) sp.set('active', params.active)
  if (params.q) sp.set('q', params.q)
  const str = sp.toString()
  return str ? `?${str}` : ''
}

async function loadData(filter: ActiveFilter, q: string) {
  try {
    const prisma = getPrisma()
    const where: Prisma.ClassWhereInput = {}
    if (filter === 'ACTIVE') where.isActive = true
    if (filter === 'INACTIVE') where.isActive = false
    if (q.length >= 2) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [classes, totalAll, totalActive, totalInactive] = await Promise.all([
      prisma.class.findMany({
        where,
        orderBy: [{ isActive: 'desc' }, { nextSession: 'asc' }, { updatedAt: 'desc' }],
        select: {
          id: true,
          title: true,
          description: true,
          scheduleDay: true,
          scheduleTime: true,
          price: true,
          priceOld: true,
          quota: true,
          registeredCount: true,
          isActive: true,
          nextSession: true,
          photoUrl: true,
        },
      }),
      prisma.class.count(),
      prisma.class.count({ where: { isActive: true } }),
      prisma.class.count({ where: { isActive: false } }),
    ])

    return {
      classes,
      counts: { ALL: totalAll, ACTIVE: totalActive, INACTIVE: totalInactive },
      dbAvailable: true,
    }
  } catch {
    return {
      classes: [] as Array<{
        id: string
        title: string
        description: string
        scheduleDay: string
        scheduleTime: string
        price: number
        priceOld: number | null
        quota: number
        registeredCount: number
        isActive: boolean
        nextSession: Date | null
        photoUrl: string | null
      }>,
      counts: { ALL: 0, ACTIVE: 0, INACTIVE: 0 },
      dbAvailable: false,
    }
  }
}

function formatNextSession(date: Date | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export default async function AdminKelasPage({ searchParams }: PageProps) {
  const activeRaw = sanitizeText(searchParams?.active, { maxLength: 16 }).toUpperCase()
  const filter: ActiveFilter = (['ACTIVE', 'INACTIVE'] as const).includes(
    activeRaw as 'ACTIVE' | 'INACTIVE',
  )
    ? (activeRaw as ActiveFilter)
    : 'ALL'
  const q = sanitizeText(searchParams?.q, { maxLength: 80 })
  const data = await loadData(filter, q)

  return (
    <>
      {!data.dbAvailable ? (
        <div className={dashStyles.dbWarning} role="status">
          <strong>Database belum terhubung.</strong> Periksa <code>DATABASE_URL</code> di{' '}
          <code>.env.local</code>.
        </div>
      ) : null}

      <section className={bookingStyles.toolbar}>
        <div className={bookingStyles.filterRow}>
          {FILTER_KEYS.map((key) => {
            const href = `/admin/kelas${buildQuery({
              active: key === 'ALL' ? null : key,
              q,
            })}`
            const active = filter === key
            return (
              <Link
                key={key}
                href={href}
                className={`${bookingStyles.chip} ${active ? bookingStyles.chipActive : ''}`}
              >
                <span>{FILTER_LABEL[key]}</span>
                <span className={bookingStyles.chipCount}>{data.counts[key]}</span>
              </Link>
            )
          })}
        </div>

        <Button href="/admin/kelas/new" variant="primary" size="md">
          <Plus weight="regular" />
          Tambah Kelas
        </Button>
      </section>

      {data.classes.length === 0 ? (
        <div className={dashStyles.tableWrap}>
          <div className={dashStyles.empty}>
            <UsersThree weight="regular" size={36} />
            <p>
              {data.dbAvailable
                ? 'Belum ada kelas pada filter ini.'
                : 'Tidak dapat memuat data kelas.'}
            </p>
            {data.dbAvailable ? (
              <Link href="/admin/kelas/new" className={dashStyles.emptyLink}>
                Tambah kelas pertama →
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {data.classes.map((c) => {
            const isFull = c.quota > 0 && c.registeredCount >= c.quota
            const quotaPct = c.quota > 0 ? Math.min(100, (c.registeredCount / c.quota) * 100) : 0
            const unlimited = c.quota === 0
            return (
              <article key={c.id} className={styles.card}>
                <div className={styles.cover}>
                  {c.photoUrl ? (
                    <Image
                      src={c.photoUrl}
                      alt={c.title}
                      fill
                      sizes="(max-width: 720px) 100vw, 360px"
                      className={styles.coverImg}
                    />
                  ) : (
                    <div className={styles.coverIcon}>
                      <ImageSquare weight="regular" />
                    </div>
                  )}
                  {isFull ? <span className={styles.fullBadge}>Penuh</span> : null}
                  {!c.isActive ? <span className={styles.inactiveBadge}>Nonaktif</span> : null}
                </div>

                <div className={styles.body}>
                  <h3 className={styles.title}>{c.title}</h3>
                  <p className={styles.desc}>{c.description}</p>

                  <div className={styles.metaRow}>
                    <span className={styles.meta}>
                      <CalendarBlank weight="regular" />
                      {c.scheduleDay}
                    </span>
                    <span className={styles.meta}>
                      <Clock weight="regular" />
                      {c.scheduleTime}
                    </span>
                    {c.nextSession ? (
                      <span className={styles.meta}>
                        <CalendarBlank weight="regular" />
                        {formatNextSession(c.nextSession)}
                      </span>
                    ) : null}
                  </div>

                  <div className={styles.priceRow}>
                    {c.price > 0 ? (
                      <>
                        <span className={styles.price}>{formatRupiah(c.price)}</span>
                        {c.priceOld && c.priceOld > c.price ? (
                          <span className={styles.priceOld}>{formatRupiah(c.priceOld)}</span>
                        ) : null}
                      </>
                    ) : (
                      <span className={styles.priceFree}>GRATIS</span>
                    )}
                  </div>

                  <div className={styles.quotaBar}>
                    <div className={styles.quotaBarTrack}>
                      <div
                        className={`${styles.quotaBarFill} ${isFull ? styles.full : ''}`}
                        style={{ width: unlimited ? '0%' : `${quotaPct}%` }}
                      />
                    </div>
                    <div className={styles.quotaLabel}>
                      <span>
                        {c.registeredCount} terdaftar
                      </span>
                      <span>{unlimited ? 'Tanpa batas' : `kuota ${c.quota}`}</span>
                    </div>
                  </div>

                  <ClassListItem id={c.id} title={c.title} />
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
