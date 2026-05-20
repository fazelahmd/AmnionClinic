import { NextResponse, type NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { withApiHandler } from '@/lib/api-handler'
import { getPrisma } from '@/lib/db'
import { revalidatePublicAbout } from '@/lib/revalidate'
import { sanitizeText } from '@/lib/sanitize'
import { isAboutIconKey } from '@/lib/about-icons'
import {
  ABOUT_PAGE_ID,
  type AboutListItem,
  type PublicAboutContent,
  type TrustStat,
} from '@/lib/about-defaults'

export const runtime = 'nodejs'

const MAX_TRUST_STATS = 4
const MAX_PHILOSOPHY_ITEMS = 6
const MAX_VISION_FEATURES = 4

interface AboutPayload {
  heroEyebrow?: unknown
  heroTitleLine1?: unknown
  heroTitleLine2?: unknown
  heroTitleAccent?: unknown
  heroDesc?: unknown
  trustStats?: unknown
  philosophyEyebrow?: unknown
  philosophyTitleLine1?: unknown
  philosophyTitleLine2?: unknown
  philosophyDesc?: unknown
  philosophyItems?: unknown
  visionEyebrow?: unknown
  visionTitleLine1?: unknown
  visionTitleLine2?: unknown
  visionDesc?: unknown
  visionFeatures?: unknown
}

function reqText(v: unknown, max: number, fieldKey: string, errors: Record<string, string>, multiline = false): string {
  const cleaned = sanitizeText(v, { maxLength: max, multiline })
  if (cleaned.length < 2) errors[fieldKey] = 'Wajib diisi (min 2 karakter).'
  return cleaned
}

function parseTrustStats(value: unknown, errors: Record<string, string>): TrustStat[] {
  if (!Array.isArray(value)) {
    errors.trustStats = 'Trust stats harus berupa daftar.'
    return []
  }
  const out: TrustStat[] = []
  for (const raw of value.slice(0, MAX_TRUST_STATS)) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    const v = sanitizeText(r.value, { maxLength: 24 })
    const l = sanitizeText(r.label, { maxLength: 80 })
    if (v && l) out.push({ value: v, label: l })
  }
  if (out.length === 0) errors.trustStats = 'Minimal 1 trust stat (value + label).'
  return out
}

function parseAboutItems(
  value: unknown,
  max: number,
  fieldKey: string,
  errors: Record<string, string>,
): AboutListItem[] {
  if (!Array.isArray(value)) {
    errors[fieldKey] = 'Item harus berupa daftar.'
    return []
  }
  const out: AboutListItem[] = []
  for (const raw of value.slice(0, max)) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    const iconKey = isAboutIconKey(r.iconKey) ? r.iconKey : 'Heart'
    const title = sanitizeText(r.title, { maxLength: 80 })
    const desc = sanitizeText(r.desc, { maxLength: 280 })
    if (title && desc) out.push({ iconKey, title, desc })
  }
  if (out.length === 0) errors[fieldKey] = 'Minimal 1 item.'
  return out
}

function parsePayload(
  payload: AboutPayload,
  errors: Record<string, string>,
): PublicAboutContent {
  return {
    heroEyebrow: reqText(payload.heroEyebrow, 80, 'heroEyebrow', errors),
    heroTitleLine1: reqText(payload.heroTitleLine1, 80, 'heroTitleLine1', errors),
    heroTitleLine2: reqText(payload.heroTitleLine2, 80, 'heroTitleLine2', errors),
    heroTitleAccent: reqText(payload.heroTitleAccent, 40, 'heroTitleAccent', errors),
    heroDesc: reqText(payload.heroDesc, 600, 'heroDesc', errors, true),
    trustStats: parseTrustStats(payload.trustStats, errors),
    philosophyEyebrow: reqText(payload.philosophyEyebrow, 80, 'philosophyEyebrow', errors),
    philosophyTitleLine1: reqText(payload.philosophyTitleLine1, 80, 'philosophyTitleLine1', errors),
    philosophyTitleLine2: reqText(payload.philosophyTitleLine2, 80, 'philosophyTitleLine2', errors),
    philosophyDesc: reqText(payload.philosophyDesc, 600, 'philosophyDesc', errors, true),
    philosophyItems: parseAboutItems(payload.philosophyItems, MAX_PHILOSOPHY_ITEMS, 'philosophyItems', errors),
    visionEyebrow: reqText(payload.visionEyebrow, 80, 'visionEyebrow', errors),
    visionTitleLine1: reqText(payload.visionTitleLine1, 80, 'visionTitleLine1', errors),
    visionTitleLine2: reqText(payload.visionTitleLine2, 80, 'visionTitleLine2', errors),
    visionDesc: reqText(payload.visionDesc, 600, 'visionDesc', errors, true),
    visionFeatures: parseAboutItems(payload.visionFeatures, MAX_VISION_FEATURES, 'visionFeatures', errors),
  }
}

export const PATCH = withApiHandler(
  async (request: NextRequest) => {
    requireAdmin(request)

    let payload: AboutPayload
    try {
      payload = (await request.json()) as AboutPayload
    } catch {
      return NextResponse.json({ error: 'Body request harus berupa JSON.' }, { status: 400 })
    }

    const errors: Record<string, string> = {}
    const parsed = parsePayload(payload, errors)
    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { error: 'Sebagian field tidak valid.', errors },
        { status: 400 },
      )
    }

    const prisma = getPrisma()
    await prisma.aboutPage.upsert({
      where: { id: ABOUT_PAGE_ID },
      update: {
        heroEyebrow: parsed.heroEyebrow,
        heroTitleLine1: parsed.heroTitleLine1,
        heroTitleLine2: parsed.heroTitleLine2,
        heroTitleAccent: parsed.heroTitleAccent,
        heroDesc: parsed.heroDesc,
        trustStats: parsed.trustStats as unknown as Prisma.InputJsonValue,
        philosophyEyebrow: parsed.philosophyEyebrow,
        philosophyTitleLine1: parsed.philosophyTitleLine1,
        philosophyTitleLine2: parsed.philosophyTitleLine2,
        philosophyDesc: parsed.philosophyDesc,
        philosophyItems: parsed.philosophyItems as unknown as Prisma.InputJsonValue,
        visionEyebrow: parsed.visionEyebrow,
        visionTitleLine1: parsed.visionTitleLine1,
        visionTitleLine2: parsed.visionTitleLine2,
        visionDesc: parsed.visionDesc,
        visionFeatures: parsed.visionFeatures as unknown as Prisma.InputJsonValue,
      },
      create: {
        id: ABOUT_PAGE_ID,
        heroEyebrow: parsed.heroEyebrow,
        heroTitleLine1: parsed.heroTitleLine1,
        heroTitleLine2: parsed.heroTitleLine2,
        heroTitleAccent: parsed.heroTitleAccent,
        heroDesc: parsed.heroDesc,
        trustStats: parsed.trustStats as unknown as Prisma.InputJsonValue,
        philosophyEyebrow: parsed.philosophyEyebrow,
        philosophyTitleLine1: parsed.philosophyTitleLine1,
        philosophyTitleLine2: parsed.philosophyTitleLine2,
        philosophyDesc: parsed.philosophyDesc,
        philosophyItems: parsed.philosophyItems as unknown as Prisma.InputJsonValue,
        visionEyebrow: parsed.visionEyebrow,
        visionTitleLine1: parsed.visionTitleLine1,
        visionTitleLine2: parsed.visionTitleLine2,
        visionDesc: parsed.visionDesc,
        visionFeatures: parsed.visionFeatures as unknown as Prisma.InputJsonValue,
      },
    })

    revalidatePublicAbout()
    return NextResponse.json(
      { data: parsed, message: 'Halaman Tentang berhasil diperbarui.' },
      { status: 200 },
    )
  },
  {
    fallbackError: 'Gagal menyimpan halaman Tentang.',
    onUnexpectedError: (error) => {
      console.error('[PATCH /api/about] gagal:', error)
    },
  },
)
