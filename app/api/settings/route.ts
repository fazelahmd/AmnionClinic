import { NextResponse, type NextRequest } from 'next/server'
import { SettingKey } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicSettings } from '@/lib/revalidate'
import {
  SETTING_KEYS,
  VALID_KEY,
  sanitizeSettingValue,
  type SettingsMap,
} from './_shared'

export const runtime = 'nodejs'

export const GET = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)
    const prisma = getPrisma()
    const rows = await prisma.clinicSetting.findMany({
      select: { key: true, value: true, updatedAt: true },
    })

    const data: SettingsMap = {}
    const meta: Record<string, string> = {}
    for (const row of rows) {
      data[row.key] = row.value
      meta[row.key] = row.updatedAt.toISOString()
    }
    // Ensure all keys present (even if empty) so admin form is consistent
    for (const key of SETTING_KEYS) {
      if (!(key in data)) data[key] = ''
    }

    return NextResponse.json({ data, meta }, { status: 200 })
  },
  { fallbackError: 'Gagal memuat pengaturan.' },
)

export const PUT = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    let payload: SettingsMap
    try {
      payload = (await request.json()) as SettingsMap
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const errors: Record<string, string> = {}
    const sanitized: Array<{ key: SettingKey; value: string }> = []

    for (const [rawKey, rawValue] of Object.entries(payload ?? {})) {
      if (!VALID_KEY.has(rawKey)) continue // ignore unknown keys
      const key = rawKey as SettingKey
      const cleaned = sanitizeSettingValue(key, rawValue, errors)
      sanitized.push({ key, value: cleaned })
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: 'Sebagian field tidak valid.', errors }, { status: 400 })
    }

    if (sanitized.length === 0) {
      return NextResponse.json({ error: 'Tidak ada perubahan.' }, { status: 400 })
    }

    const prisma = getPrisma()
    await prisma.$transaction(
      sanitized.map(({ key, value }) =>
        prisma.clinicSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        }),
      ),
    )

    // Return fresh full map
    const rows = await prisma.clinicSetting.findMany({
      select: { key: true, value: true },
    })
    const data: SettingsMap = {}
    for (const key of SETTING_KEYS) data[key] = ''
    for (const row of rows) data[row.key] = row.value

    revalidatePublicSettings()
    return NextResponse.json(
      { data, message: 'Pengaturan berhasil disimpan.' },
      { status: 200 },
    )
  },
  { fallbackError: 'Gagal menyimpan pengaturan.' },
)
