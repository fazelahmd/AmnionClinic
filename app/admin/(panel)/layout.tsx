import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getAdminFromCookies } from '@/lib/auth'
import { getPrisma } from '@/lib/db'
import { Sidebar } from '@/components/admin/Sidebar'
import { TopBar } from '@/components/admin/TopBar'
import styles from '@/styles/components/admin/AdminShell.module.css'

export const dynamic = 'force-dynamic'

async function getPendingBookingsCount(): Promise<number | undefined> {
  try {
    const prisma = getPrisma()
    return await prisma.booking.count({ where: { status: 'PENDING' } })
  } catch {
    return undefined
  }
}

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const admin = getAdminFromCookies()
  if (!admin) {
    redirect('/admin/login')
  }

  const pendingBookings = await getPendingBookingsCount()

  return (
    <div className={styles.shell}>
      <Sidebar pendingBookings={pendingBookings} />
      <div className={styles.main}>
        <TopBar adminName={admin.name} adminEmail={admin.email} />
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  )
}
