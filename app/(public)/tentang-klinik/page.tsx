import type { Metadata } from 'next'
import Image from 'next/image'
import {
  ArrowRight,
  CalendarCheck,
} from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { CtaBanner } from '@/components/public/CtaBanner'
import { resolveIcon } from '@/lib/about-icons'
import { getPublicAbout } from '@/lib/queries/public-about'
import { getPublicContent } from '@/lib/queries/public-content'
import styles from '@/styles/components/Tentang.module.css'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const about = await getPublicAbout()
  return {
    title: 'Tentang Klinik — Amnion Clinic',
    description: about.heroDesc,
  }
}

export default async function TentangKlinikPage() {
  const [about, content] = await Promise.all([
    getPublicAbout(),
    getPublicContent(),
  ])

  return (
    <>
      <Hero
        background={{
          src: '/images/lounge2.webp',
          alt: 'Area lounge Amnion Clinic dengan sofa, jendela besar, dan cahaya alami',
        }}
        eyebrow={about.heroEyebrow}
        title={
          <>
            {about.heroTitleLine1}
            <br />
            {about.heroTitleLine2}{' '}
            <span className="accent">{about.heroTitleAccent}</span>
          </>
        }
        desc={about.heroDesc}
        primaryCta={{
          href: '#booking',
          label: 'Jadwalkan Kunjungan',
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: '#filosofi',
          label: 'Filosofi Kami',
          icon: <ArrowRight weight="regular" />,
        }}
        trust={about.trustStats}
      />

      {/* ── Filosofi Kami ── */}
      <section className="section" id="filosofi">
        <div className="container">
          <SectionHeader
            layout="center"
            eyebrow={about.philosophyEyebrow}
            title={
              <>
                {about.philosophyTitleLine1}
                <br />
                {about.philosophyTitleLine2}
              </>
            }
            desc={about.philosophyDesc}
          />

          <div className={styles.philosophyGrid}>
            {about.philosophyItems.map((item, idx) => {
              const Icon = resolveIcon(item.iconKey)
              return (
                <article key={idx} className={styles.philosophyCard}>
                  <span className={styles.philosophyIcon} aria-hidden>
                    <Icon weight="regular" />
                  </span>
                  <h3 className={styles.philosophyTitle}>{item.title}</h3>
                  <p className={styles.philosophyDesc}>{item.desc}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Visi & Misi ── */}
      <section className="section section-alt">
        <div className="container">
          <div className={styles.visionGrid}>
            <div className={styles.visionContent}>
              <span className="eyebrow">{about.visionEyebrow}</span>
              <div className="rule" />
              <h2
                className={styles.philosophyTitle}
                style={{ fontSize: 'clamp(32px, 4vw, 52px)', lineHeight: 1.08 }}
              >
                {about.visionTitleLine1}
                <br />
                {about.visionTitleLine2}
              </h2>
              <p className={styles.visionDesc}>{about.visionDesc}</p>

              <div className={styles.featureList}>
                {about.visionFeatures.map((f, idx) => {
                  const Icon = resolveIcon(f.iconKey)
                  return (
                    <div key={idx} className={styles.featureRow}>
                      <span className={styles.featureIcon} aria-hidden>
                        <Icon weight="regular" />
                      </span>
                      <div className={styles.featureText}>
                        <h4>{f.title}</h4>
                        <p>{f.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className={styles.visionImage}>
              <Image
                src="/images/nature-view-room.webp"
                alt="Ruang konsultasi Amnion Clinic dengan view alam"
                fill
                sizes="(max-width: 960px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      <CtaBanner content={content.global.ctaBanner} />
    </>
  )
}
