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

export function MarqueeStrip() {
  // Duplicate the list so the loop is seamless.
  const looped = [...ITEMS, ...ITEMS]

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
