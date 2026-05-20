/**
 * Migration script: untuk artikel/service yang coverUrl-nya mengarah ke
 * file lokal `/images/...jpg` — file fisiknya `.webp`, jadi update DB.
 *
 * Hanya menyentuh path yang dimulai `/images/`. URL absolute (Supabase, dll)
 * dibiarkan utuh karena itu adalah file upload betulan.
 *
 * Jalankan: `node scripts/fix-local-image-ext.mjs`
 */
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { config } from 'dotenv'

config({ path: '.env.local' })
config({ path: '.env' })

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL not set')

const adapter = new PrismaPg(url)
const prisma = new PrismaClient({ adapter })

const LOCAL_IMG_JPG = /^\/images\/[^"'?\s]+\.jpe?g$/i

function rewrite(url) {
  return url.replace(/\.jpe?g$/i, '.webp')
}

const articles = await prisma.article.findMany({
  where: { coverUrl: { contains: '/images/' } },
  select: { id: true, slug: true, coverUrl: true },
})

let touched = 0
for (const a of articles) {
  if (!a.coverUrl || !LOCAL_IMG_JPG.test(a.coverUrl)) continue
  const next = rewrite(a.coverUrl)
  await prisma.article.update({
    where: { id: a.id },
    data: { coverUrl: next },
  })
  console.log(`✓ ${a.slug}: ${a.coverUrl} → ${next}`)
  touched++
}

console.log(`\nUpdated ${touched} article(s).`)
await prisma.$disconnect()
