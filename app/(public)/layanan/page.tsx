import type { Metadata } from 'next'
import {
  ArrowRight,
  Baby,
  CalendarCheck,
  FlowerLotus,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { PillarCard, PillarGrid } from '@/components/public/PillarCard'
import { Button } from '@/components/ui/Button'
import { SERVICES } from '@/lib/data/services'
import { getPublicContent } from '@/lib/queries/public-content'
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

export default async function LayananIndexPage() {
  const content = await getPublicContent()
  const layanan = content.layanan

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
          icon: <ArrowRight weight="regular" />,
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

          <PillarGrid>
            {(['kehamilan', 'anak', 'beauty'] as const).map((slug) => {
              const s = SERVICES[slug]
              const summary = layanan.pillarSummaries[slug]
              return (
                <PillarCard
                  key={slug}
                  number={PILLAR_NUMBER[slug]}
                  tone={s.tone}
                  badge={summary.badge}
                  title={summary.title}
                  description={summary.description}
                  items={summary.items}
                  linkLabel={summary.linkLabel}
                  href={`/layanan/${slug}`}
                  icon={PILLAR_ICONS[slug]}
                />
              )
            })}
          </PillarGrid>
        </div>
      </section>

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
              <ArrowRight weight="regular" />
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
