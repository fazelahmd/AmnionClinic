#!/usr/bin/env node
/**
 * Convert semua .jpg / .jpeg / .png di public/images/ → .webp
 * Default: lossy quality 82 (sweet spot ukuran vs kualitas).
 * File ber-alpha (logo, dst) → lossless supaya transparansi tetap bersih.
 *
 * Usage:
 *   node scripts/convert-images.mjs           # convert + biarkan original
 *   node scripts/convert-images.mjs --delete  # convert + hapus original setelah sukses
 */

import { readdir, stat, unlink } from 'node:fs/promises'
import { extname, join, basename, dirname } from 'node:path'
import sharp from 'sharp'

const ROOT = new URL('../public/images/', import.meta.url).pathname
const QUALITY = 82
const SOURCE_EXT = new Set(['.jpg', '.jpeg', '.png'])
const DELETE_ORIGINALS = process.argv.includes('--delete')

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      yield* walk(full)
    } else if (entry.isFile()) {
      yield full
    }
  }
}

function fmtBytes(n) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(2)} MB`
}

async function convertOne(srcPath) {
  const ext = extname(srcPath).toLowerCase()
  if (!SOURCE_EXT.has(ext)) return null

  const dir = dirname(srcPath)
  const base = basename(srcPath, ext)
  const destPath = join(dir, `${base}.webp`)

  const meta = await sharp(srcPath).metadata()
  const hasAlpha = Boolean(meta.hasAlpha)

  const pipeline = sharp(srcPath).webp(
    hasAlpha
      ? { lossless: true, effort: 5 }
      : { quality: QUALITY, effort: 5 },
  )

  await pipeline.toFile(destPath)

  const [srcStat, destStat] = await Promise.all([stat(srcPath), stat(destPath)])
  const saved = srcStat.size - destStat.size
  const pct = ((saved / srcStat.size) * 100).toFixed(1)

  console.log(
    `  ${basename(srcPath).padEnd(36)}  ${fmtBytes(srcStat.size).padStart(10)} → ${fmtBytes(destStat.size).padStart(10)}  (-${pct}%)${hasAlpha ? '  [alpha]' : ''}`,
  )

  if (DELETE_ORIGINALS) {
    await unlink(srcPath)
  }

  return { src: srcStat.size, dest: destStat.size, hasAlpha }
}

async function main() {
  console.log(`\n→ Converting ${ROOT}`)
  console.log(`  Quality: ${QUALITY} (lossless for files with alpha)`)
  console.log(`  Delete originals: ${DELETE_ORIGINALS ? 'YES' : 'no (dry-keep)'}\n`)

  let totalSrc = 0
  let totalDest = 0
  let count = 0

  for await (const file of walk(ROOT)) {
    const result = await convertOne(file)
    if (result) {
      totalSrc += result.src
      totalDest += result.dest
      count += 1
    }
  }

  console.log(`\n  ─────────────────────────────────────────────────────────────`)
  console.log(
    `  Total: ${count} files  ${fmtBytes(totalSrc)} → ${fmtBytes(totalDest)}  (saved ${fmtBytes(totalSrc - totalDest)})\n`,
  )
}

main().catch((err) => {
  console.error('Conversion failed:', err)
  process.exit(1)
})
