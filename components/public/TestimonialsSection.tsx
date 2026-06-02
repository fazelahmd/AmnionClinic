'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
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
  const stackRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (count <= 1) return undefined

    let frame = 0

    const updateActiveCard = () => {
      if (frame) window.cancelAnimationFrame(frame)

      frame = window.requestAnimationFrame(() => {
        const stack = stackRef.current
        if (!stack) return

        const rect = stack.getBoundingClientRect()
        const viewportHeight = window.innerHeight || 1
        const scrollableDistance = Math.max(rect.height - viewportHeight, 1)
        const rawProgress = (-rect.top + viewportHeight * 0.08) / scrollableDistance
        const progress = Math.min(0.999, Math.max(0, rawProgress))
        const nextIndex = Math.min(count - 1, Math.floor(progress * count))

        setActiveIndex((current) => (current === nextIndex ? current : nextIndex))
      })
    }

    updateActiveCard()
    window.addEventListener('scroll', updateActiveCard, { passive: true })
    window.addEventListener('resize', updateActiveCard)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateActiveCard)
      window.removeEventListener('resize', updateActiveCard)
    }
  }, [count])

  return (
    <section className={cn('section', styles.section)} id="testimoni">
      <WavyDivider
        position="top"
        color="rgb(45, 74, 62)"
        attached
        className={styles.greenWave}
      />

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

      {count > 0 && (
        <div className={styles.experience}>
          <div className={styles.experienceGrid}>
            <aside className={styles.stickyMenu} aria-label="Navigasi testimoni">
              <span className={styles.menuEyebrow}>Kisah Pasien</span>
              <div className={styles.menuLinks}>
                {testimonials.map((t, i) => (
                  <div
                    key={t.id}
                    className={cn(styles.menuLink, i === activeIndex && styles.menuLinkActive)}
                    aria-current={i === activeIndex ? 'step' : undefined}
                  >
                    <span className={styles.menuNumber}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={styles.menuName}>{t.name}</span>
                    <span className={styles.menuRole}>{t.role || 'Pasien Amnion Clinic'}</span>
                  </div>
                ))}
              </div>
            </aside>

            <div
              ref={stackRef}
              className={styles.stackContainer}
              style={{ minHeight: `${Math.max(count, 1) * 82}vh` }}
            >
              <div className={styles.stickyFrame}>
                {testimonials.map((t, i) => {
                  const rating = Math.max(0, Math.min(t.rating, 5))
                  const isActive = i === activeIndex
                  const isLong = t.content.length > 240

                  return (
                    <article
                      key={t.id}
                      id={`testimoni-${i + 1}`}
                      className={cn(
                        styles.testimonialCard,
                        isActive && styles.testimonialCardActive,
                        i < activeIndex && styles.testimonialCardPrevious,
                        i > activeIndex && styles.testimonialCardNext,
                        isLong && styles.testimonialCardLong,
                      )}
                    >
                      <div
                        className={cn(
                          styles.stickyCard,
                          styles[toneToCard[t.tone] as keyof typeof styles],
                        )}
                      >
                        <div className={styles.cardAside}>
                          <span className={styles.cardNumber}>{String(i + 1).padStart(2, '0')}</span>
                          <div className={styles.asideMeta}>
                            <span>Amnion Clinic</span>
                            <strong>{t.role || 'Pasien'}</strong>
                          </div>
                        </div>

                        <div className={styles.cardContent}>
                          <Quotes weight="fill" className={styles.quoteIcon} />

                          <div className={styles.stars} aria-label={`Rating ${rating} dari 5`}>
                            {Array.from({ length: rating }).map((_, j) => (
                              <Star key={j} weight="fill" />
                            ))}
                          </div>

                          <blockquote className={styles.text}>
                            &ldquo;{t.content}&rdquo;
                          </blockquote>

                          <div className={styles.author}>
                            <div className={cn(styles.av, styles[toneToAv[t.tone] as keyof typeof styles])}>
                              {t.avatarUrl ? (
                                <Image
                                  src={t.avatarUrl}
                                  alt={`Foto ${t.name}`}
                                  fill
                                  sizes="52px"
                                  className={styles.avImg}
                                />
                              ) : (
                                t.initials
                              )}
                            </div>
                            <div>
                              <div className={styles.authorName}>{t.name}</div>
                              {t.role ? <div className={styles.authorRole}>{t.role}</div> : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
