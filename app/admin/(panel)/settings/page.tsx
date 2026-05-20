import type { Metadata } from 'next'
import { SettingKey } from '@prisma/client'
import { getPrisma } from '@/lib/db'
import { SettingsForm, type SettingsMap } from './SettingsForm'
import dashStyles from '@/styles/components/admin/AdminDashboard.module.css'

export const metadata: Metadata = {
  title: 'Pengaturan · Amnion Admin',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

async function loadSettings(): Promise<{ data: SettingsMap; dbAvailable: boolean }> {
  try {
    const prisma = getPrisma()
    const rows = await prisma.clinicSetting.findMany({
      select: { key: true, value: true },
    })
    const data: SettingsMap = {}
    for (const row of rows) data[row.key] = row.value
    // Ensure all keys present
    for (const key of Object.values(SettingKey)) {
      if (!(key in data)) data[key] = ''
    }
    return { data, dbAvailable: true }
  } catch {
    const empty: SettingsMap = {}
    for (const key of Object.values(SettingKey)) empty[key] = ''
    return { data: empty, dbAvailable: false }
  }
}

export default async function AdminSettingsPage() {
  const { data, dbAvailable } = await loadSettings()
  return (
    <>
      {!dbAvailable ? (
        <div className={dashStyles.dbWarning} role="status">
          <strong>Database belum terhubung.</strong> Periksa <code>DATABASE_URL</code> di{' '}
          <code>.env.local</code>.
        </div>
      ) : null}
      <SettingsForm initial={data} />
    </>
  )
}
