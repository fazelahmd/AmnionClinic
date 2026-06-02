import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { Prisma } from '@prisma/client'
import { Chats, Plus, Star } from '@phosphor-icons/react/dist/ssr'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'
import { Button } from '@/components/ui/Button'
import { getInitials } from '@/lib/utils'
import { TestimonialListItem } from './TestimonialListItem'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'
import bookingStyles from '@/styles/components/admin/AdminBooking.module.css'
import styles from '@/styles/components/admin/AdminTestimoni.module.css'

export const metadata: Metadata = {
  title: 'Testimoni · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams?: { published?: string; q?: string }
}

type Filter = 'ALL' | 'PUBLISHED' | 'DRAFT'

const FILTER_KEYS: Filter[] = ['ALL', 'PUBLISHED', 'DRAFT']
const FILTER_LABEL: Record<Filter, string> = {
  ALL: 'Semua',
  PUBLISHED: 'Terpublikasi',
  DRAFT: 'Draft',
}

const TONE_CYCLE = ['avRose', 'avSage', 'avChampagne'] as const

function buildQuery(params: { published?: string | null; q?: string }) {
  const sp = new URLSearchParams()
  if (params.published) sp.set('published', params.published)
  if (params.q) sp.set('q', params.q)
  const str = sp.toString()
  return str ? `?${str}` : ''
}

async function loadData(filter: Filter, q: string) {
  try {
    const prisma = getPrisma()
    const where: Prisma.TestimonialWhereInput = {}
    if (filter === 'PUBLISHED') where.isPublished = true
    if (filter === 'DRAFT') where.isPublished = false
    if (q.length >= 2) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { role: { contains: q, mode: 'insensitive' } },
        { content: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [items, totalAll, totalPublished, totalDraft] = await Promise.all([
      prisma.testimonial.findMany({
        where,
        orderBy: [{ isPublished: 'desc' }, { displayOrder: 'asc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          name: true,
          role: true,
          content: true,
          rating: true,
          avatarUrl: true,
          avatarInitials: true,
          isPublished: true,
          displayOrder: true,
          createdAt: true,
        },
      }),
      prisma.testimonial.count(),
      prisma.testimonial.count({ where: { isPublished: true } }),
      prisma.testimonial.count({ where: { isPublished: false } }),
    ])

    return {
      items,
      counts: { ALL: totalAll, PUBLISHED: totalPublished, DRAFT: totalDraft },
      dbAvailable: true,
    }
  } catch {
    return {
      items: [] as Array<{
        id: string
        name: string
        role: string | null
        content: string
        rating: number
        avatarUrl: string | null
        avatarInitials: string | null
        isPublished: boolean
        displayOrder: number
        createdAt: Date
      }>,
      counts: { ALL: 0, PUBLISHED: 0, DRAFT: 0 },
      dbAvailable: false,
    }
  }
}

export default async function AdminTestimoniPage({ searchParams }: PageProps) {
  const publishedRaw = sanitizeText(searchParams?.published, { maxLength: 16 }).toUpperCase()
  const filter: Filter = (['PUBLISHED', 'DRAFT'] as const).includes(
    publishedRaw as 'PUBLISHED' | 'DRAFT',
  )
    ? (publishedRaw as Filter)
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
            const href = `/admin/testimoni${buildQuery({
              published: key === 'ALL' ? null : key,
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

        <Button href="/admin/testimoni/new" variant="primary" size="md">
          <Plus weight="regular" />
          Tambah Testimoni
        </Button>
      </section>

      {data.items.length === 0 ? (
        <div className={dashStyles.tableWrap}>
          <div className={dashStyles.empty}>
            <Chats weight="regular" size={36} />
            <p>
              {data.dbAvailable
                ? 'Belum ada testimoni pada filter ini.'
                : 'Tidak dapat memuat data testimoni.'}
            </p>
            {data.dbAvailable ? (
              <Link href="/admin/testimoni/new" className={dashStyles.emptyLink}>
                Tambah testimoni pertama
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {data.items.map((t, index) => {
            const initials = (t.avatarInitials || getInitials(t.name)).slice(0, 4)
            const toneClass = styles[TONE_CYCLE[index % TONE_CYCLE.length]]
            return (
              <div key={t.id} className={styles.cardWrap}>
                <article className={styles.card}>
                  <span
                    className={`${styles.statusBadge} ${
                      t.isPublished ? styles.publishedBadge : styles.draftBadge
                    }`}
                  >
                    {t.isPublished ? 'Publish' : 'Draft'}
                  </span>

                  <div className={styles.head}>
                    {t.avatarUrl ? (
                      <span className={styles.avPhoto} aria-hidden>
                        <Image
                          src={t.avatarUrl}
                          alt=""
                          fill
                          sizes="44px"
                          className={styles.avPhotoImg}
                        />
                      </span>
                    ) : (
                      <span className={`${styles.av} ${toneClass}`} aria-hidden>
                        {initials || '?'}
                      </span>
                    )}
                    <div className={styles.identity}>
                      <h3 className={styles.name}>{t.name}</h3>
                      <p className={styles.role}>{t.role ?? '—'}</p>
                    </div>
                  </div>

                  <div className={styles.stars} aria-label={`Rating ${t.rating} dari 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        weight={n <= t.rating ? 'fill' : 'regular'}
                        className={n <= t.rating ? '' : styles.dim}
                      />
                    ))}
                  </div>

                  <p className={styles.quote}>{t.content}</p>

                  <div className={styles.meta}>
                    <span>Urutan #{t.displayOrder || '—'}</span>
                  </div>

                  <TestimonialListItem id={t.id} name={t.name} />
                </article>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
