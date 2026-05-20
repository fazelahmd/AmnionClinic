import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ArticleCategory, Prisma } from '@prisma/client'
import {
  Article,
  CalendarBlank,
  EyeSlash,
  ImageSquare,
  Plus,
} from '@phosphor-icons/react/dist/ssr'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'
import { Button } from '@/components/ui/Button'
import { BlogListItem } from './BlogListItem'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'
import bookingStyles from '@/styles/components/admin/AdminBooking.module.css'
import styles from '@/styles/components/admin/AdminKelas.module.css'

export const metadata: Metadata = {
  title: 'Blog · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams?: { category?: string; published?: string; q?: string }
}

type Filter = 'ALL' | 'PUBLISHED' | 'DRAFT'

const FILTER_KEYS: Filter[] = ['ALL', 'PUBLISHED', 'DRAFT']
const FILTER_LABEL: Record<Filter, string> = {
  ALL: 'Semua',
  PUBLISHED: 'Terpublikasi',
  DRAFT: 'Draft',
}

const CATEGORY_LABEL: Record<ArticleCategory, string> = {
  KEHAMILAN: 'Kehamilan',
  ANAK: 'Anak',
  NUTRISI: 'Nutrisi',
  BEAUTY: 'Beauty',
  WELLNESS: 'Wellness',
  PARENTING: 'Parenting',
}

const VALID_CATEGORY = new Set<string>(Object.values(ArticleCategory))

function buildQuery(params: { published?: string | null; category?: string | null; q?: string }) {
  const sp = new URLSearchParams()
  if (params.published) sp.set('published', params.published)
  if (params.category) sp.set('category', params.category)
  if (params.q) sp.set('q', params.q)
  const str = sp.toString()
  return str ? `?${str}` : ''
}

async function loadData(filter: Filter, category: ArticleCategory | null, q: string) {
  try {
    const prisma = getPrisma()
    const where: Prisma.ArticleWhereInput = {}
    if (filter === 'PUBLISHED') where.isPublished = true
    if (filter === 'DRAFT') where.isPublished = false
    if (category) where.category = category
    if (q.length >= 2) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { excerpt: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [articles, totalAll, totalPublished, totalDraft] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          coverUrl: true,
          category: true,
          isPublished: true,
          publishedAt: true,
          updatedAt: true,
        },
      }),
      prisma.article.count(),
      prisma.article.count({ where: { isPublished: true } }),
      prisma.article.count({ where: { isPublished: false } }),
    ])

    return {
      articles,
      counts: { ALL: totalAll, PUBLISHED: totalPublished, DRAFT: totalDraft },
      dbAvailable: true,
    }
  } catch {
    return {
      articles: [] as Array<{
        id: string
        slug: string
        title: string
        excerpt: string
        coverUrl: string | null
        category: ArticleCategory
        isPublished: boolean
        publishedAt: Date | null
        updatedAt: Date
      }>,
      counts: { ALL: 0, PUBLISHED: 0, DRAFT: 0 },
      dbAvailable: false,
    }
  }
}

function formatDate(date: Date | null): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export default async function AdminBlogPage({ searchParams }: PageProps) {
  const publishedRaw = sanitizeText(searchParams?.published, { maxLength: 16 }).toUpperCase()
  const filter: Filter = (['PUBLISHED', 'DRAFT'] as const).includes(
    publishedRaw as 'PUBLISHED' | 'DRAFT',
  )
    ? (publishedRaw as Filter)
    : 'ALL'
  const categoryRaw = sanitizeText(searchParams?.category, { maxLength: 32 }).toUpperCase()
  const category: ArticleCategory | null = VALID_CATEGORY.has(categoryRaw)
    ? (categoryRaw as ArticleCategory)
    : null
  const q = sanitizeText(searchParams?.q, { maxLength: 80 })
  const data = await loadData(filter, category, q)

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
            const href = `/admin/blog${buildQuery({
              published: key === 'ALL' ? null : key,
              category: category ?? null,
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

        <Button href="/admin/blog/new" variant="primary" size="md">
          <Plus weight="regular" />
          Tulis Artikel
        </Button>
      </section>

      {data.articles.length === 0 ? (
        <div className={dashStyles.tableWrap}>
          <div className={dashStyles.empty}>
            <Article weight="regular" size={36} />
            <p>
              {data.dbAvailable
                ? 'Belum ada artikel pada filter ini.'
                : 'Tidak dapat memuat data artikel.'}
            </p>
            {data.dbAvailable ? (
              <Link href="/admin/blog/new" className={dashStyles.emptyLink}>
                Tulis artikel pertama →
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {data.articles.map((a) => (
            <article key={a.id} className={styles.card}>
              <div className={styles.cover}>
                {a.coverUrl ? (
                  <Image
                    src={a.coverUrl}
                    alt={a.title}
                    fill
                    sizes="(max-width: 720px) 100vw, 360px"
                    className={styles.coverImg}
                  />
                ) : (
                  <div className={styles.coverIcon}>
                    <ImageSquare weight="regular" />
                  </div>
                )}
                {!a.isPublished ? <span className={styles.inactiveBadge}>Draft</span> : null}
              </div>

              <div className={styles.body}>
                <h3 className={styles.title}>{a.title}</h3>
                <p className={styles.desc}>{a.excerpt}</p>

                <div className={styles.metaRow}>
                  <span className={styles.meta}>
                    <CalendarBlank weight="regular" />
                    {a.isPublished ? formatDate(a.publishedAt) : 'Belum publish'}
                  </span>
                  <span className={styles.meta}>
                    {a.isPublished ? null : <EyeSlash weight="regular" />}
                    {CATEGORY_LABEL[a.category]}
                  </span>
                </div>

                <BlogListItem slug={a.slug} title={a.title} />
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
