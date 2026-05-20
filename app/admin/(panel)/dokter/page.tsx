import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Pilar, Prisma } from '@prisma/client'
import {
  CalendarBlank,
  Plus,
  Stethoscope,
  UserCircle,
} from '@phosphor-icons/react/dist/ssr'
import { getPrisma } from '@/lib/db'
import { sanitizeText } from '@/lib/sanitize'
import { Button } from '@/components/ui/Button'
import { SPEC_CONFIG } from '@/lib/data/doctor-spec'
import cardStyles from '@/styles/components/DoctorCard.module.css'
import { DoctorListItem } from './DoctorListItem'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'
import bookingStyles from '@/styles/components/admin/AdminBooking.module.css'
import styles from '@/styles/components/admin/AdminDokter.module.css'

export const metadata: Metadata = {
  title: 'Dokter · Amnion Admin',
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
    const where: Prisma.DoctorWhereInput = {}
    if (pilar) where.pilar = pilar
    if (q.length >= 2) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { specialization: { contains: q, mode: 'insensitive' } },
        { title: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [doctors, counts] = await Promise.all([
      prisma.doctor.findMany({
        where,
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        select: {
          id: true,
          slug: true,
          name: true,
          title: true,
          specialization: true,
          pilar: true,
          specType: true,
          photoUrl: true,
          isActive: true,
          displayOrder: true,
          _count: { select: { schedules: true } },
        },
      }),
      prisma.doctor.groupBy({
        by: ['pilar'],
        _count: { _all: true },
      }),
    ])

    const total = await prisma.doctor.count()
    const counter: Record<'ALL' | Pilar, number> = {
      ALL: total,
      KEHAMILAN: 0,
      ANAK: 0,
      BEAUTY_WELLNESS: 0,
    }
    for (const c of counts) {
      counter[c.pilar] = c._count._all
    }

    return { doctors, counts: counter, dbAvailable: true }
  } catch {
    return {
      doctors: [],
      counts: { ALL: 0, KEHAMILAN: 0, ANAK: 0, BEAUTY_WELLNESS: 0 } as Record<'ALL' | Pilar, number>,
      dbAvailable: false,
    }
  }
}

export default async function AdminDokterPage({ searchParams }: PageProps) {
  const pilarRaw = sanitizeText(searchParams?.pilar, { maxLength: 32 }).toUpperCase()
  const pilar: Pilar | null = VALID_PILAR.has(pilarRaw) ? (pilarRaw as Pilar) : null
  const q = sanitizeText(searchParams?.q, { maxLength: 80 })
  const data = await loadData(pilar, q)
  const activeKey: 'ALL' | Pilar = pilar ?? 'ALL'

  return (
    <>
      {!data.dbAvailable ? (
        <div className={dashStyles.dbWarning} role="status">
          <strong>Database belum terhubung.</strong> Periksa <code>DATABASE_URL</code>{' '}
          di <code>.env.local</code>.
        </div>
      ) : null}

      <section className={bookingStyles.toolbar}>
        <div className={bookingStyles.filterRow}>
          {FILTER_KEYS.map((key) => {
            const href = `/admin/dokter${buildQuery({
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

        <Button href="/admin/dokter/new" variant="primary" size="md">
          <Plus weight="regular" />
          Tambah Dokter
        </Button>
      </section>

      {data.doctors.length === 0 ? (
        <div className={dashStyles.tableWrap}>
          <div className={dashStyles.empty}>
            <UserCircle weight="regular" size={36} />
            <p>
              {data.dbAvailable
                ? 'Belum ada dokter terdaftar untuk filter ini.'
                : 'Tidak dapat memuat data dokter.'}
            </p>
            {data.dbAvailable ? (
              <Link href="/admin/dokter/new" className={dashStyles.emptyLink}>
                Tambah dokter pertama →
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {data.doctors.map((d) => {
            const bgClass = cardStyles[SPEC_CONFIG[d.specType].bgClass]
            return (
            <article key={d.id} className={styles.card}>
              <div className={`${styles.photoWrap} ${bgClass}`}>
                {d.photoUrl ? (
                  <div className={cardStyles.portraitFrame}>
                    <Image
                      src={d.photoUrl}
                      alt={d.name}
                      fill
                      sizes="(max-width: 720px) 100vw, 320px"
                      className={cardStyles.portrait}
                    />
                  </div>
                ) : (
                  <div className={styles.photoPlaceholder}>
                    <UserCircle weight="regular" />
                  </div>
                )}
                <span className={`${styles.pilarBadge} ${styles[`pilar_${d.pilar}`]}`}>
                  {PILAR_LABEL[d.pilar]}
                </span>
                {!d.isActive ? (
                  <span className={styles.inactiveBadge}>Nonaktif</span>
                ) : null}
              </div>
              <div className={styles.body}>
                <header className={styles.cardHead}>
                  <h3 className={styles.name}>{d.name}</h3>
                  <p className={styles.title}>{d.title}</p>
                </header>
                <p className={styles.spec}>{d.specialization}</p>
                <div className={styles.metaRow}>
                  <span className={styles.meta}>
                    <CalendarBlank weight="regular" />
                    {d._count.schedules} jadwal
                  </span>
                  <span className={styles.meta}>
                    <Stethoscope weight="regular" />
                    #{d.displayOrder}
                  </span>
                </div>
                <DoctorListItem id={d.id} name={d.name} />
              </div>
            </article>
            )
          })}
        </div>
      )}
    </>
  )
}
