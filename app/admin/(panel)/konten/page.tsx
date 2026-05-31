import { getPublicContent } from '@/lib/queries/public-content'
import { PublicContentForm } from './PublicContentForm'

export const dynamic = 'force-dynamic'

export default async function AdminPublicContentPage() {
  const initial = await getPublicContent()
  return <PublicContentForm initial={initial} />
}
