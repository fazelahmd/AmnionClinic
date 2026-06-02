import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Pilar, Prisma } from '@prisma/client'
import {
  Baby,
  FlowerLotus,
  Plus,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import type { ComponentType } from 'react'
import type { IconProps } from '@phosphor-icons/react'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'
import { Button } from '@/components/ui/Button'
import { ServiceListItem } from './ServiceListItem'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'
import bookingStyles from '@/styles/components/admin/AdminBooking.module.css'
import styles from '@/styles/components/admin/AdminDokter.module.css'

export const metadata: Metadata = {
  title: 'Layanan · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams?: { pilar?: string; q?: string }
}

const PILAR_LABEL: Record<Pilar | 'ALL', string> = {
  ALL: 'Semua',
  KEHAMILAN: 'Kehamilan',
  ANAK: 'Anak',
  BEAUTY_WELLNESS: 'Beauty',
}

const FILTER_KEYS: Array<'ALL' | Pilar> = ['ALL', 'KEHAMILAN', 'ANAK', 'BEAUTY_WELLNESS']
const VALID_PILAR = new Set<string>(Object.values(Pilar))

const PILAR_ICON: Record<Pilar, ComponentType<IconProps>> = {
  KEHAMILAN: FlowerLotus,
  ANAK: Baby,
  BEAUTY_WELLNESS: UsersThree,
}

function buildQuery(params: { pilar?: string | null; q?: string }) {
  const sp = new URLSearchParams()
  if (params.pilar) sp.set('pilar', params.pilar)
  if (params.q) sp.set('q', params.q)
  const str = sp.toString()
  return str ? `?${str}` : ''
}

async function loadData(pilar: Pilar | null, q: string) {
  try {
    const prisma = getPrisma()
    const where: Prisma.ServiceWhereInput = {}
    if (pilar) where.pilar = pilar
    if (q.length >= 2) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [services, counts] = await Promise.all([
      prisma.service.findMany({
        where,
        orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
        select: {
          id: true,
          slug: true,
          pilar: true,
          title: true,
          description: true,
          iconName: true,
          heroImageUrl: true,
          isActive: true,
          displayOrder: true,
        },
      }),
      prisma.service.groupBy({
        by: ['pilar'],
        _count: { _all: true },
      }),
    ])

    const total = await prisma.service.count()
    const counter: Record<'ALL' | Pilar, number> = {
      ALL: total,
      KEHAMILAN: 0,
      ANAK: 0,
      BEAUTY_WELLNESS: 0,
    }
    for (const c of counts) counter[c.pilar] = c._count._all

    return { services, counts: counter, dbAvailable: true }
  } catch {
    return {
      services: [] as Array<{
        id: string
        slug: string
        pilar: Pilar
        title: string
        description: string
        iconName: string | null
        heroImageUrl: string | null
        isActive: boolean
        displayOrder: number
      }>,
      counts: { ALL: 0, KEHAMILAN: 0, ANAK: 0, BEAUTY_WELLNESS: 0 } as Record<'ALL' | Pilar, number>,
      dbAvailable: false,
    }
  }
}

export default async function AdminLayananPage({ searchParams }: PageProps) {
  const pilarRaw = sanitizeText(searchParams?.pilar, { maxLength: 32 }).toUpperCase()
  const pilar: Pilar | null = VALID_PILAR.has(pilarRaw) ? (pilarRaw as Pilar) : null
  const q = sanitizeText(searchParams?.q, { maxLength: 80 })
  const data = await loadData(pilar, q)
  const activeKey: 'ALL' | Pilar = pilar ?? 'ALL'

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
            const href = `/admin/layanan${buildQuery({
              pilar: key === 'ALL' ? null : key,
              q,
            })}`
            const active = activeKey === key
            return (
              <Link
                key={key}
                href={href}
                className={`${bookingStyles.chip} ${active ? bookingStyles.chipActive : ''}`}
              >
                <span>{PILAR_LABEL[key]}</span>
                <span className={bookingStyles.chipCount}>{data.counts[key]}</span>
              </Link>
            )
          })}
        </div>

        <Button href="/admin/layanan/new" variant="primary" size="md">
          <Plus weight="regular" />
          Tambah Layanan
        </Button>
      </section>

      {data.services.length === 0 ? (
        <div className={dashStyles.tableWrap}>
          <div className={dashStyles.empty}>
            <FlowerLotus weight="regular" size={36} />
            <p>
              {data.dbAvailable
                ? 'Belum ada layanan pada filter ini.'
                : 'Tidak dapat memuat data layanan.'}
            </p>
            {data.dbAvailable ? (
              <Link href="/admin/layanan/new" className={dashStyles.emptyLink}>
                Tambah layanan pertama
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {data.services.map((s) => {
            const PilarIcon = PILAR_ICON[s.pilar]
            return (
              <article key={s.id} className={styles.card}>
                <div
                  className={styles.photoWrap}
                  style={{
                    background:
                      s.pilar === 'KEHAMILAN'
                        ? 'linear-gradient(160deg, var(--rose-ss), var(--rose-l))'
                        : s.pilar === 'ANAK'
                          ? 'linear-gradient(160deg, var(--sage-s), var(--sage-l))'
                          : 'linear-gradient(160deg, var(--champagne-s), var(--champagne-l))',
                  }}
                >
                  {s.heroImageUrl ? (
                    <Image
                      src={s.heroImageUrl}
                      alt={s.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className={styles.photoImg}
                    />
                  ) : (
                    <div className={styles.photoPlaceholder}>
                      <PilarIcon weight="regular" />
                    </div>
                  )}
                  <span className={`${styles.pilarBadge} ${styles[`pilar_${s.pilar}`]}`}>
                    {PILAR_LABEL[s.pilar]}
                  </span>
                  {!s.isActive ? <span className={styles.inactiveBadge}>Nonaktif</span> : null}
                </div>
                <div className={styles.body}>
                  <header className={styles.cardHead}>
                    <h3 className={styles.name}>{s.title}</h3>
                    <p className={styles.title}>/{s.slug}</p>
                  </header>
                  <p className={styles.spec}>
                    {s.description.length > 140
                      ? `${s.description.slice(0, 140)}…`
                      : s.description}
                  </p>
                  <div className={styles.metaRow}>
                    <span className={styles.meta}>#{s.displayOrder}</span>
                    {s.iconName ? <span className={styles.meta}>ikon: {s.iconName}</span> : null}
                  </div>
                  <ServiceListItem slug={s.slug} title={s.title} />
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
