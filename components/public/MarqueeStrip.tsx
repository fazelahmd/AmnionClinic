import { Flower } from '@phosphor-icons/react/dist/ssr'
import styles from '@/styles/components/MarqueeStrip.module.css'

const ITEMS = [
  'Obstetri & Ginekologi',
  'Fetal Medicine & NIPT',
  'Tumbuh Kembang Anak',
  'Psikologi Klinis',
  'Prenatal Yoga & Senam',
  'Beauty Aman Bumil & Busui',
  'Infus Vitamin & Stem Cell',
  'Laktasi & MPASI',
] as const

interface MarqueeStripProps {
  items?: string[]
}

export function MarqueeStrip({ items = [...ITEMS] }: MarqueeStripProps) {
  // Duplicate the list so the loop is seamless.
  const safeItems = items.length > 0 ? items : [...ITEMS]
  const looped = [...safeItems, ...safeItems]

  return (
    <div className={styles.marquee} aria-label="Layanan unggulan" role="marquee">
      <div className={styles.track}>
        {looped.map((label, idx) => (
          <span key={`${label}-${idx}`} className={styles.item}>
            {label}
            <Flower weight="regular" aria-hidden />
          </span>
        ))}
      </div>
    </div>
  )
}
