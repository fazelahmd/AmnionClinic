'use client'

import { Star, Quotes } from '@phosphor-icons/react/dist/ssr'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { WavyDivider } from '@/components/public/WavyDivider'
import type { PublicTestimonial, TestimonialTone } from '@/lib/queries/public-testimonials'
import type { SectionContent } from '@/lib/public-content/defaults'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/TestimonialsSection.module.css'

const toneToAv: Record<TestimonialTone, string> = {
  rose: 'avRose',
  sage: 'avSage',
  champagne: 'avChampagne',
}

const toneToCard: Record<TestimonialTone, string> = {
  rose: 'cardRose',
  sage: 'cardSage',
  champagne: 'cardChampagne',
}

interface TestimonialsSectionProps {
  testimonials: PublicTestimonial[]
  header?: SectionContent
}

const DEFAULT_HEADER: SectionContent = {
  eyebrow: 'Kata Mereka',
  titleLines: ['Cerita dari', 'kunjungan di Amnion.'],
  desc:
    'Pengalaman singkat dari pasien dan keluarga yang pernah berkonsultasi, mengikuti kelas, atau menjalani perawatan di Amnion Clinic.',
}

export function TestimonialsSection({ testimonials, header = DEFAULT_HEADER }: TestimonialsSectionProps) {
  const count = testimonials.length

  return (
    <section className={cn('section', styles.section)}>
      <WavyDivider position="top" />

      {/* Header – sticky at top so it scrolls away naturally */}
      <div className={styles.headerWrap}>
        <div className="container">
          <SectionHeader
            layout="center"
            eyebrow={header.eyebrow}
            title={<ContentTitle lines={header.titleLines} />}
            desc={header.desc}
            ivory
          />
        </div>
      </div>

      {/* Sticky scroll stack */}
      {count > 0 && (
        <div className={styles.stackContainer}>
          {testimonials.map((t, i) => (
            <div
              key={t.id}
              className={styles.scrollSlot}
            >
              <div
                className={cn(
                  styles.stickyCard,
                  styles[toneToCard[t.tone] as keyof typeof styles],
                )}
                style={{
                  // Each card sticks slightly lower → creates stacking
                  top: `${80 + i * 24}px`,
                  zIndex: count + i, // Later cards on top
                }}
              >
                <div className={styles.cardContent}>
                  <Quotes weight="fill" className={styles.quoteIcon} />

                  <div className={styles.stars} aria-label={`Rating ${t.rating} dari 5`}>
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} weight="fill" />
                    ))}
                  </div>

                  <blockquote className={styles.text}>
                    &ldquo;{t.content}&rdquo;
                  </blockquote>

                  <div className={styles.author}>
                    <div className={cn(styles.av, styles[toneToAv[t.tone] as keyof typeof styles])}>
                      {t.initials}
                    </div>
                    <div>
                      <div className={styles.authorName}>{t.name}</div>
                      {t.role ? <div className={styles.authorRole}>{t.role}</div> : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
