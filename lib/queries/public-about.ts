import 'server-only'
import { getPrisma } from '@/lib/db'
import { isAboutIconKey } from '@/lib/about-icons'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'
import {
  ABOUT_DEFAULTS,
  ABOUT_PAGE_ID,
  type AboutListItem,
  type PublicAboutContent,
  type TrustStat,
} from '@/lib/about-defaults'

export {
  ABOUT_DEFAULTS,
  ABOUT_PAGE_ID,
  type AboutListItem,
  type PublicAboutContent,
  type TrustStat,
}

function asString(v: unknown, fallback: string): string {
  return typeof v === 'string' && v.trim() ? v : fallback
}

function asTrustStats(v: unknown, fallback: TrustStat[]): TrustStat[] {
  if (!Array.isArray(v)) return fallback
  const items: TrustStat[] = []
  for (const raw of v) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    const value = typeof r.value === 'string' ? r.value.trim() : ''
    const label = typeof r.label === 'string' ? r.label.trim() : ''
    if (value && label) items.push({ value, label })
  }
  return items.length > 0 ? items.slice(0, 5) : fallback
}

function asAboutItems(v: unknown, fallback: AboutListItem[]): AboutListItem[] {
  if (!Array.isArray(v)) return fallback
  const items: AboutListItem[] = []
  for (const raw of v) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    const iconKey = isAboutIconKey(r.iconKey) ? r.iconKey : 'Heart'
    const title = typeof r.title === 'string' ? r.title.trim() : ''
    const desc = typeof r.desc === 'string' ? r.desc.trim() : ''
    if (title && desc) items.push({ iconKey, title, desc })
  }
  return items.length > 0 ? items : fallback
}

export async function getPublicAbout(): Promise<PublicAboutContent> {
  try {
    const prisma = getPrisma()
    const row = await withPublicQueryTimeout(
      prisma.aboutPage.findUnique({
        where: { id: ABOUT_PAGE_ID },
      }),
    )
    if (!row) return ABOUT_DEFAULTS

    return {
      heroEyebrow: asString(row.heroEyebrow, ABOUT_DEFAULTS.heroEyebrow),
      heroTitleLine1: asString(row.heroTitleLine1, ABOUT_DEFAULTS.heroTitleLine1),
      heroTitleLine2: asString(row.heroTitleLine2, ABOUT_DEFAULTS.heroTitleLine2),
      heroTitleAccent: asString(row.heroTitleAccent, ABOUT_DEFAULTS.heroTitleAccent),
      heroDesc: asString(row.heroDesc, ABOUT_DEFAULTS.heroDesc),
      trustStats: asTrustStats(row.trustStats, ABOUT_DEFAULTS.trustStats),
      philosophyEyebrow: asString(row.philosophyEyebrow, ABOUT_DEFAULTS.philosophyEyebrow),
      philosophyTitleLine1: asString(row.philosophyTitleLine1, ABOUT_DEFAULTS.philosophyTitleLine1),
      philosophyTitleLine2: asString(row.philosophyTitleLine2, ABOUT_DEFAULTS.philosophyTitleLine2),
      philosophyDesc: asString(row.philosophyDesc, ABOUT_DEFAULTS.philosophyDesc),
      philosophyItems: asAboutItems(row.philosophyItems, ABOUT_DEFAULTS.philosophyItems),
      visionEyebrow: asString(row.visionEyebrow, ABOUT_DEFAULTS.visionEyebrow),
      visionTitleLine1: asString(row.visionTitleLine1, ABOUT_DEFAULTS.visionTitleLine1),
      visionTitleLine2: asString(row.visionTitleLine2, ABOUT_DEFAULTS.visionTitleLine2),
      visionDesc: asString(row.visionDesc, ABOUT_DEFAULTS.visionDesc),
      visionFeatures: asAboutItems(row.visionFeatures, ABOUT_DEFAULTS.visionFeatures),
    }
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return ABOUT_DEFAULTS
  }
}
