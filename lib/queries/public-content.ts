import 'server-only'
import { getPrisma } from '@/lib/db'
import {
  rethrowTransientPublicQueryError,
  withPublicQueryTimeout,
} from '@/lib/queries/public-query-timeout'
import { PUBLIC_CONTENT_KEY } from '@/lib/public-content/defaults'
import {
  mergePublicContent,
} from '@/lib/public-content/content'
import type { PublicSiteContent } from '@/lib/public-content/defaults'

export async function getPublicContent(): Promise<PublicSiteContent> {
  try {
    const prisma = getPrisma()
    const row = await withPublicQueryTimeout(
      prisma.publicContent.findUnique({
        where: { key: PUBLIC_CONTENT_KEY },
        select: { value: true },
      }),
    )
    return mergePublicContent(row?.value)
  } catch (error) {
    rethrowTransientPublicQueryError(error)
    return mergePublicContent(null)
  }
}
