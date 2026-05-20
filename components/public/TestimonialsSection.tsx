import { Star } from '@phosphor-icons/react/dist/ssr'
import { SectionHeader } from '@/components/public/SectionHeader'
import type { PublicTestimonial, TestimonialTone } from '@/lib/queries/public-testimonials'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/TestimonialsSection.module.css'

const STATS = [
  { value: '15', highlight: 'K+', label: 'Keluarga dilayani' },
  { value: '12', highlight: '', label: 'Spesialis & terapis' },
  { value: '120', highlight: '+', label: 'Kelas & workshop / tahun' },
  { value: '4.9', highlight: ' ★', label: 'Rating dari pasien' },
]

const toneToAv: Record<TestimonialTone, string> = {
  rose: 'avRose',
  sage: 'avSage',
  champagne: 'avChampagne',
}

interface TestimonialsSectionProps {
  testimonials: PublicTestimonial[]
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  return (
    <section className="section section-dark">
      <div className="container">
        <SectionHeader
          ivory
          layout="center"
          eyebrow="Kata Mereka"
          title={
            <>
              Dipercaya ribuan
              <br />
              ibu di Bintaro.
            </>
          }
          desc="Lebih dari 15.000 keluarga telah mempercayakan perjalanan mereka — kehamilan, tumbuh kembang anak, hingga perawatan diri — pada Amnion Clinic."
        />

        {testimonials.length > 0 ? (
          <div className={styles.grid}>
            {testimonials.map((t) => (
              <article key={t.id} className={styles.card}>
                <span className={styles.quoteMark} aria-hidden>
                  &ldquo;
                </span>
                <div className={styles.stars} aria-label={`Rating ${t.rating} dari 5`}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} weight="fill" />
                  ))}
                </div>
                <p className={styles.text}>{t.content}</p>
                <div className={styles.author}>
                  <div className={cn(styles.av, styles[toneToAv[t.tone] as keyof typeof styles])}>
                    {t.initials}
                  </div>
                  <div>
                    <div className={styles.authorName}>{t.name}</div>
                    {t.role ? <div className={styles.authorRole}>{t.role}</div> : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}

        <div className={styles.statsStrip}>
          {STATS.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <div className={styles.statValue}>
                {stat.value}
                {stat.highlight && <span className="gold">{stat.highlight}</span>}
              </div>
              <div className={styles.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
