import type { Metadata } from 'next'
import {
  Baby,
  CalendarCheck,
  FlowerLotus,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { PillarAccordion } from '@/components/public/PillarCard'
import { Button } from '@/components/ui/Button'
import { SERVICES } from '@/lib/data/services'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicServices } from '@/lib/queries/public-services'
import styles from '@/styles/components/Layanan.module.css'

export const metadata: Metadata = {
  title: 'Layanan — 3 Pilar Mother, Child & Wellness',
  description:
    'Tiga pilar layanan Amnion Clinic — Kehamilan, Anak & Keluarga, dan Beauty & Wellness Aman. Semua dikurasi dokter spesialis di Bintaro Sektor 9.',
}

const PILLAR_ICONS = {
  kehamilan: <Baby weight="regular" />,
  anak: <UsersThree weight="regular" />,
  beauty: <FlowerLotus weight="regular" />,
} as const

const PILLAR_NUMBER: Record<string, string> = {
  kehamilan: '01',
  anak: '02',
  beauty: '03',
}

const SERVICE_SLUGS = ['kehamilan', 'anak', 'beauty'] as const
const SERVICE_SLUG_SET = new Set<string>(SERVICE_SLUGS)

const PILLAR_LABEL_BY_ENUM: Record<string, string> = {
  KEHAMILAN: 'Kehamilan',
  ANAK: 'Anak & Keluarga',
  BEAUTY_WELLNESS: 'Beauty & Wellness',
}

const PILLAR_TONE_BY_ENUM = {
  KEHAMILAN: 'rose',
  ANAK: 'sage',
  BEAUTY_WELLNESS: 'champagne',
} as const

const PILLAR_ICON_BY_ENUM = {
  KEHAMILAN: <Baby weight="regular" />,
  ANAK: <UsersThree weight="regular" />,
  BEAUTY_WELLNESS: <FlowerLotus weight="regular" />,
} as const

export default async function LayananIndexPage() {
  const [content, activeServices] = await Promise.all([
    getPublicContent(),
    getPublicServices(),
  ])
  const layanan = content.layanan
  const servicesBySlug = new Map(activeServices.map((service) => [service.slug, service]))
  const mainPillars = SERVICE_SLUGS.map((slug) => {
    const s = SERVICES[slug]
    const summary = layanan.pillarSummaries[slug]
    const dbService = servicesBySlug.get(slug)

    return {
      number: PILLAR_NUMBER[slug],
      tone: s.tone,
      badge: summary.badge,
      title: dbService?.title || summary.title,
      description: dbService?.description || summary.description,
      image: dbService?.heroImageUrl || summary.imageSrc,
      items: summary.items,
      linkLabel: summary.linkLabel,
      href: `/layanan/${slug}`,
      icon: PILLAR_ICONS[slug],
    }
  })
  const additionalServices = activeServices.filter((service) => !SERVICE_SLUG_SET.has(service.slug))

  return (
    <>
      <Hero
        background={{
          src: layanan.hero.backgroundSrc,
          alt: layanan.hero.backgroundAlt,
        }}
        eyebrow={layanan.hero.eyebrow}
        title={<ContentTitle lines={layanan.hero.titleLines} accent={layanan.hero.accent} />}
        desc={layanan.hero.desc}
        primaryCta={{
          href: '/booking',
          label: 'Jadwalkan Konsultasi',
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: '#pilar',
          label: 'Jelajahi Pilar',
        }}
      />

      <section className="section" id="pilar">
        <div className="container">
          <SectionHeader
            layout="center"
            eyebrow={layanan.pillarsHeader.eyebrow}
            title={<ContentTitle lines={layanan.pillarsHeader.titleLines} />}
            desc={layanan.pillarsHeader.desc}
          />

          <PillarAccordion pillars={mainPillars} />
        </div>
      </section>

      {additionalServices.length > 0 ? (
        <section className="section section-alt">
          <div className="container">
            <SectionHeader
              layout="between"
              eyebrow="Layanan Tambahan"
              title={<ContentTitle lines={['Layanan aktif', 'dari admin.']} />}
              desc="Daftar ini otomatis mengikuti layanan yang ditambahkan dan diaktifkan dari dashboard admin."
            />

            <div className={styles.serviceGrid}>
              {additionalServices.map((service) => {
                const tone =
                  PILLAR_TONE_BY_ENUM[service.pilar as keyof typeof PILLAR_TONE_BY_ENUM] ?? 'rose'
                const image =
                  service.heroImageUrl ??
                  layanan.pillarSummaries.kehamilan.imageSrc

                return (
                  <a
                    key={service.slug}
                    href={`/layanan/${service.slug}`}
                    className={`${styles.serviceCard} ${styles[`serviceCard_${tone}`]}`}
                  >
                    <span className={styles.serviceImage} style={{ backgroundImage: `url(${image})` }} />
                    <span className={styles.serviceIcon}>
                      {PILLAR_ICON_BY_ENUM[service.pilar as keyof typeof PILLAR_ICON_BY_ENUM] ?? (
                        <Baby weight="regular" />
                      )}
                    </span>
                    <span className={styles.serviceBadge}>
                      {PILLAR_LABEL_BY_ENUM[service.pilar] ?? 'Layanan'}
                    </span>
                    <strong>{service.title}</strong>
                    <span>{service.description}</span>
                  </a>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* CTA strip */}
      <section className="section section-dark section-tight">
        <div className="container" style={{ textAlign: 'center' }}>
          <SectionHeader
            ivory
            layout="center"
            eyebrow={layanan.cta.eyebrow}
            title={<ContentTitle lines={layanan.cta.titleLines} />}
            desc={layanan.cta.desc}
          />
          <div className={styles.ctaActions}>
            <Button href="/booking" variant="ivory-solid" size="md">
              <CalendarCheck weight="regular" />
              {layanan.cta.primaryLabel}
            </Button>
            <Button href="/kontak" variant="ivory" size="md">
              {layanan.cta.secondaryLabel}
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
