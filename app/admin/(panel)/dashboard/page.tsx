import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Article,
  CalendarBlank,
  CalendarCheck,
  ChatTeardropDots,
  CheckCircle,
  Hourglass,
  Stethoscope,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import { getPrisma } from '@/lib/db'
import { StatsCard, StatsGrid } from '@/components/admin/StatsCard'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { Button } from '@/components/ui/Button'
import styles from '@/styles/components/admin/AdminDashboard.module.css'

export const metadata: Metadata = {
  title: 'Dashboard · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

interface DashboardStats {
  totalBookings: number
  pendingBookings: number
  confirmedThisMonth: number
  activeDoctors: number
  activeClasses: number
  publishedArticles: number
  chatbotEntries: number
  recentBookings: Array<{
    id: string
    name: string
    service: string
    phone: string
    status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'COMPLETED'
    createdAt: Date
    preferredDate: Date | null
    preferredTime: string | null
  }>
  dbAvailable: boolean
}

async function loadStats(): Promise<DashboardStats> {
  const fallback: DashboardStats = {
    totalBookings: 0,
    pendingBookings: 0,
    confirmedThisMonth: 0,
    activeDoctors: 0,
    activeClasses: 0,
    publishedArticles: 0,
    chatbotEntries: 0,
    recentBookings: [],
    dbAvailable: false,
  }

  try {
    const prisma = getPrisma()
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const [
      totalBookings,
      pendingBookings,
      confirmedThisMonth,
      activeDoctors,
      activeClasses,
      publishedArticles,
      chatbotEntries,
      recentBookings,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({
        where: { status: 'CONFIRMED', updatedAt: { gte: startOfMonth } },
      }),
      prisma.doctor.count({ where: { isActive: true } }),
      prisma.class.count({ where: { isActive: true } }),
      prisma.article.count({ where: { isPublished: true } }),
      prisma.chatbotKnowledge.count({ where: { isActive: true } }),
      prisma.booking.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          name: true,
          service: true,
          phone: true,
          status: true,
          createdAt: true,
          preferredDate: true,
          preferredTime: true,
        },
      }),
    ])

    return {
      totalBookings,
      pendingBookings,
      confirmedThisMonth,
      activeDoctors,
      activeClasses,
      publishedArticles,
      chatbotEntries,
      recentBookings,
      dbAvailable: true,
    }
  } catch {
    return fallback
  }
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

function fmtDate(d: Date | null) {
  if (!d) return '—'
  return dateFormatter.format(d)
}

export default async function AdminDashboardPage() {
  const stats = await loadStats()

  return (
    <>
      {!stats.dbAvailable ? (
        <div className={styles.dbWarning} role="status">
          <strong>Database belum terhubung.</strong> Stats di bawah menampilkan
          nilai default. Periksa <code>DATABASE_URL</code> di <code>.env.local</code>{' '}
          dan jalankan <code>npm run db:push &amp;&amp; npm run db:seed</code>.
        </div>
      ) : null}

      <StatsGrid>
        <StatsCard
          tone="rose"
          label="Total Booking"
          value={stats.totalBookings}
          icon={<CalendarBlank weight="regular" />}
          hint="Semua booking sepanjang waktu"
        />
        <StatsCard
          tone="gold"
          label="Pending"
          value={stats.pendingBookings}
          icon={<Hourglass weight="regular" />}
          hint="Menunggu konfirmasi admin"
        />
        <StatsCard
          tone="sage"
          label="Confirmed (Bulan Ini)"
          value={stats.confirmedThisMonth}
          icon={<CheckCircle weight="regular" />}
          hint="Dikonfirmasi pada bulan berjalan"
        />
        <StatsCard
          tone="champagne"
          label="Dokter Aktif"
          value={stats.activeDoctors}
          icon={<Stethoscope weight="regular" />}
          hint="Tampil di halaman publik"
        />
        <StatsCard
          tone="neutral"
          label="Kelas Aktif"
          value={stats.activeClasses}
          icon={<UsersThree weight="regular" />}
          hint="Bisa didaftari oleh peserta"
        />
        <StatsCard
          tone="neutral"
          label="Artikel Terbit"
          value={stats.publishedArticles}
          icon={<Article weight="regular" />}
          hint="Artikel publish di /blog"
        />
        <StatsCard
          tone="neutral"
          label="Chatbot FAQ"
          value={stats.chatbotEntries}
          icon={<ChatTeardropDots weight="regular" />}
          hint="Entri knowledge base aktif"
        />
      </StatsGrid>

      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle}>Booking Terbaru</h2>
            <p className={styles.sectionDesc}>
              6 pengajuan terakhir dari form publik. Konfirmasi lewat halaman Booking.
            </p>
          </div>
          <Button href="/admin/booking" variant="secondary" size="sm">
            Lihat semua
            <CalendarCheck weight="regular" />
          </Button>
        </header>

        <div className={styles.tableWrap}>
          {stats.recentBookings.length === 0 ? (
            <div className={styles.empty}>
              <p>Belum ada booking masuk.</p>
              <Link href="/booking" className={styles.emptyLink}>
                Buka halaman booking publik →
              </Link>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Layanan</th>
                  <th>Tgl Preferensi</th>
                  <th>Masuk</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div className={styles.nameCell}>
                        <span className={styles.name}>{b.name}</span>
                        <span className={styles.phone}>{b.phone}</span>
                      </div>
                    </td>
                    <td>{b.service}</td>
                    <td>
                      <div className={styles.dateCell}>
                        <span>{fmtDate(b.preferredDate)}</span>
                        {b.preferredTime ? (
                          <span className={styles.dim}>{b.preferredTime}</span>
                        ) : null}
                      </div>
                    </td>
                    <td>{fmtDate(b.createdAt)}</td>
                    <td>
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  )
}
