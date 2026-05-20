import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getAdminFromCookies } from '@/lib/auth'
import { getPrisma } from '@/lib/db'
import { AdminShellChrome } from '@/components/admin/AdminShellChrome'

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
    <AdminShellChrome
      adminName={admin.name}
      adminEmail={admin.email}
      pendingBookings={pendingBookings}
    >
      {children}
    </AdminShellChrome>
  )
}
