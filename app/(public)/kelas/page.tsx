import type { Metadata } from 'next'
import { ArrowRight, CalendarBlank, CalendarCheck, Clock, Users, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { ClassCard, ClassGrid } from '@/components/public/ClassCard'
import { ClassIcon } from '@/components/public/ClassIcon'
import { Button } from '@/components/ui/Button'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicClasses, pickRecurring } from '@/lib/queries/public-classes'
import { whatsappUrl } from '@/lib/utils'
import styles from '@/styles/components/Kelas.module.css'
import stripStyles from '@/styles/components/RecurringStrip.module.css'

export const metadata: Metadata = {
  title: 'Kelas & Workshop',
  description:
    'Jadwal kelas mingguan dan workshop spesial Amnion Clinic — prenatal yoga, MPASI, newborn care, laktasi, hingga LIVE edukasi parenting.',
}

export const revalidate = 300

export default async function KelasPage() {
  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER ?? '6287778108320'
  const [content, classes] = await Promise.all([
    getPublicContent(),
    getPublicClasses(),
  ])
  const kelas = content.kelas
  const recurringClasses = pickRecurring(classes)

  return (
    <>
      <Hero
        background={{
          src: kelas.hero.backgroundSrc,
          alt: kelas.hero.backgroundAlt,
        }}
        eyebrow={kelas.hero.eyebrow}
        title={<ContentTitle lines={kelas.hero.titleLines} accent={kelas.hero.accent} />}
        desc={kelas.hero.desc}
        primaryCta={{
          href: `#kelas-aktif`,
          label: 'Lihat Kelas Aktif',
          icon: <ArrowRight weight="regular" />,
        }}
        secondaryCta={{
          href: whatsappUrl(
            waNumber,
            kelas.questionWaMessage,
          ),
          label: 'Tanya via WhatsApp',
          icon: <WhatsappLogo weight="fill" />,
        }}
      />

      {/* Recurring weekly schedule strip */}
      <section className="section section-alt section-tight">
        <div className="container">
          <SectionHeader
            layout="center"
            eyebrow={kelas.recurringHeader.eyebrow}
            title={<ContentTitle lines={kelas.recurringHeader.titleLines} />}
            desc={kelas.recurringHeader.desc}
          />
          <div className={stripStyles.strip}>
            {recurringClasses.map((c) => (
              <div key={c.id} className={stripStyles.item}>
                <span className={stripStyles.label}>Reguler</span>
                <h3 className={stripStyles.title}>{c.title}</h3>
                <div className={stripStyles.meta}>
                  <span>
                    <CalendarBlank weight="regular" />
                    {c.scheduleDay}
                  </span>
                  <span>
                    <Clock weight="regular" />
                    {c.scheduleTime}
                  </span>
                  <span>
                    <Users weight="regular" />
                    {typeof c.quota === 'number' ? `${c.quota} slot` : c.quota}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All classes grid */}
      <section className="section" id="kelas-aktif">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow={kelas.allHeader.eyebrow}
            title={<ContentTitle lines={kelas.allHeader.titleLines} />}
            desc={kelas.allHeader.desc}
          />

          {classes.length === 0 ? (
            <div className={styles.emptyState}>
              {kelas.emptyText}
            </div>
          ) : (
            <ClassGrid>
              {classes.map((c) => (
                <ClassCard
                  key={c.id}
                  {...c}
                  imageIcon={<ClassIcon name={c.imageIcon} />}
                />
              ))}
            </ClassGrid>
          )}
        </div>
      </section>

      {/* Dark CTA */}
      <section className="section section-dark section-tight">
        <div className="container" style={{ textAlign: 'center' }}>
          <SectionHeader
            ivory
            layout="center"
            eyebrow={kelas.cta.eyebrow}
            title={<ContentTitle lines={kelas.cta.titleLines} />}
            desc={kelas.cta.desc}
          />
          <div className={styles.ctaActions}>
            <Button
              href={whatsappUrl(
                waNumber,
                kelas.privateWaMessage,
              )}
              variant="ivory-solid"
              size="md"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsappLogo weight="fill" />
              {kelas.cta.primaryLabel}
            </Button>
            <Button href="/booking" variant="ivory" size="md">
              <CalendarCheck weight="regular" />
              {kelas.cta.secondaryLabel}
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
