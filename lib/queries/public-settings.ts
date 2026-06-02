import 'server-only'
import { SettingKey } from '@prisma/client'
import { getPrisma } from '@/lib/db'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'

export interface PublicSettings {
  clinicName: string
  address: string
  /** Format internasional tanpa +: 6287778108320 */
  whatsappNumber: string
  /** Format display: 0877-7810-8320 */
  phoneNumber: string
  hoursWeekday: string
  hoursWeekend: string
  instagramUrl: string
  mapsEmbedUrl: string
  mapsLink: string
  email: string
}

const FALLBACK: PublicSettings = {
  clinicName: 'Amnion Clinic',
  address: 'Park 8 Boulevard, Bintaro Sektor 9, Tangerang Selatan',
  whatsappNumber: process.env.NEXT_PUBLIC_WA_NUMBER ?? '6287778108320',
  phoneNumber: '0877-7810-8320',
  hoursWeekday: 'Sen–Jum 09.00–21.00',
  hoursWeekend: 'Sab–Min 09.00–15.00',
  instagramUrl: 'https://instagram.com/amnion.clinic',
  mapsEmbedUrl: '',
  mapsLink: 'https://maps.google.com/?q=Park%208%20Boulevard%20Bintaro%20Sektor%209',
  email: 'halo@amnionclinic.com',
}

const KEY_TO_FIELD: Record<SettingKey, keyof PublicSettings> = {
  clinic_name: 'clinicName',
  address: 'address',
  whatsapp_number: 'whatsappNumber',
  phone_number: 'phoneNumber',
  hours_weekday: 'hoursWeekday',
  hours_weekend: 'hoursWeekend',
  instagram_url: 'instagramUrl',
  maps_embed_url: 'mapsEmbedUrl',
  maps_link: 'mapsLink',
  email: 'email',
}

export async function getPublicSettings(): Promise<PublicSettings> {
  try {
    const prisma = getPrisma()
    const rows = await withPublicQueryTimeout(
      prisma.clinicSetting.findMany({
        select: { key: true, value: true },
      }),
    )
    const result: PublicSettings = { ...FALLBACK }
    for (const row of rows) {
      if (!row.value) continue
      const field = KEY_TO_FIELD[row.key]
      if (field) result[field] = row.value
    }
    return result
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return FALLBACK
  }
}
