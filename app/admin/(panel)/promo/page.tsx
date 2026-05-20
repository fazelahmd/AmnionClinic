import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import type { Prisma } from '@prisma/client'
import {
  CalendarBlank,
  ImageSquare,
  Megaphone,
  Plus,
} from '@phosphor-icons/react/dist/ssr'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'
import { Button } from '@/components/ui/Button'
import { PromoListItem } from './PromoListItem'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'
import bookingStyles from '@/styles/components/admin/AdminBooking.module.css'
import styles from '@/styles/components/admin/AdminKelas.module.css'

export const metadata: Metadata = {
  title: 'Promo · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams?: { active?: string; q?: string }
}

type Filter = 'ALL' | 'ACTIVE' | 'INACTIVE'

const FILTER_KEYS: Filter[] = ['ALL', 'ACTIVE', 'INACTIVE']
const FILTER_LABEL: Record<Filter, string> = {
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

async function loadData(filter: Filter, q: string) {
  try {
    const prisma = getPrisma()
    const where: Prisma.PromoWhereInput = {}
    if (filter === 'ACTIVE') where.isActive = true
    if (filter === 'INACTIVE') where.isActive = false
    if (q.length >= 2) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { caption: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [items, totalAll, totalActive, totalInactive] = await Promise.all([
      prisma.promo.findMany({
        where,
        orderBy: [{ isActive: 'desc' }, { displayOrder: 'asc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          title: true,
          caption: true,
          photos: true,
          eventDate: true,
          isActive: true,
          displayOrder: true,
        },
      }),
      prisma.promo.count(),
      prisma.promo.count({ where: { isActive: true } }),
      prisma.promo.count({ where: { isActive: false } }),
    ])

    return {
      items,
      counts: { ALL: totalAll, ACTIVE: totalActive, INACTIVE: totalInactive },
      dbAvailable: true,
    }
  } catch {
    return {
      items: [] as Array<{
        id: string
        title: string
        caption: string
        photos: string[]
        eventDate: Date | null
        isActive: boolean
        displayOrder: number
      }>,
      counts: { ALL: 0, ACTIVE: 0, INACTIVE: 0 },
      dbAvailable: false,
    }
  }
}

function formatEventDate(date: Date | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export default async function AdminPromoPage({ searchParams }: PageProps) {
  const activeRaw = sanitizeText(searchParams?.active, { maxLength: 16 }).toUpperCase()
  const filter: Filter = (['ACTIVE', 'INACTIVE'] as const).includes(
    activeRaw as 'ACTIVE' | 'INACTIVE',
  )
    ? (activeRaw as Filter)
    : 'ALL'
  const q = sanitizeText(searchParams?.q, { maxLength: 80 })
  const data = await loadData(filter, q)

  return (
    <>
      {!data.dbAvailable ? (
        <div className={dashStyles.dbWarning} role="status">
          <strong>Database belum terhubung.</strong> Periksa <code>DATABASE_URL</code> di{' '}
          <code>.env.local</code>, lalu jalankan <code>npm run db:push</code> untuk
          membuat tabel <code>promos</code>.
        </div>
      ) : null}

      <section className={bookingStyles.toolbar}>
        <div className={bookingStyles.filterRow}>
          {FILTER_KEYS.map((key) => {
            const href = `/admin/promo${buildQuery({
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

        <Button href="/admin/promo/new" variant="primary" size="md">
          <Plus weight="regular" />
          Tambah Promo
        </Button>
      </section>

      {data.items.length === 0 ? (
        <div className={dashStyles.tableWrap}>
          <div className={dashStyles.empty}>
            <Megaphone weight="regular" size={36} />
            <p>
              {data.dbAvailable
                ? 'Belum ada promo pada filter ini.'
                : 'Tidak dapat memuat data promo.'}
            </p>
            {data.dbAvailable ? (
              <Link href="/admin/promo/new" className={dashStyles.emptyLink}>
                Tambah promo pertama →
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {data.items.map((p) => (
            <article key={p.id} className={styles.card}>
              <div className={styles.cover} style={{ aspectRatio: '1 / 1' }}>
                {p.photos[0] ? (
                  <Image
                    src={p.photos[0]}
                    alt={p.title}
                    fill
                    sizes="(max-width: 720px) 100vw, 320px"
                    className={styles.coverImg}
                  />
                ) : (
                  <div className={styles.coverIcon}>
                    <ImageSquare weight="regular" />
                  </div>
                )}
                {p.photos.length > 1 ? (
                  <span className={styles.photoCountBadge}>
                    {p.photos.length} foto
                  </span>
                ) : null}
                {!p.isActive ? <span className={styles.inactiveBadge}>Nonaktif</span> : null}
              </div>

              <div className={styles.body}>
                <h3 className={styles.title}>{p.title}</h3>
                <p className={styles.desc}>{p.caption}</p>

                <div className={styles.metaRow}>
                  {p.eventDate ? (
                    <span className={styles.meta}>
                      <CalendarBlank weight="regular" />
                      {formatEventDate(p.eventDate)}
                    </span>
                  ) : null}
                  <span className={styles.meta}>#{p.displayOrder}</span>
                </div>

                <PromoListItem id={p.id} title={p.title} />
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
