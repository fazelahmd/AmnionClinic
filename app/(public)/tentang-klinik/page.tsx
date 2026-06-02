import type { Metadata } from 'next'
import Image from 'next/image'
import {
  CalendarCheck,
} from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { CtaBanner } from '@/components/public/CtaBanner'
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

const PHILOSOPHY_IMAGES = [
  {
    src: '/images/nature-view-room.webp',
    alt: 'Ruang konsultasi Amnion Clinic dengan cahaya natural',
  },
  {
    src: '/images/child-room-full-view.webp',
    alt: 'Ruang anak Amnion Clinic yang ramah keluarga',
  },
  {
    src: '/images/lounge3.webp',
    alt: 'Area lounge Amnion Clinic yang tenang',
  },
]

const VISION_IMAGES = [
  {
    src: '/images/bed-view-ambience.webp',
    alt: 'Ruang pemeriksaan Amnion Clinic yang privat',
  },
  {
    src: '/images/child-lounge-ambience.webp',
    alt: 'Lounge anak Amnion Clinic bertema taman',
  },
  {
    src: '/images/front-office-ambience.webp',
    alt: 'Front office Amnion Clinic dengan suasana hangat',
  },
]

interface AboutFlipCardProps {
  title: string
  desc: string
  image: { src: string; alt: string }
  label: string
}

function AboutFlipCard({ title, desc, image, label }: AboutFlipCardProps) {
  return (
    <article className={styles.flipCard} tabIndex={0}>
      <div className={styles.flipInner}>
        <div className={`${styles.flipFace} ${styles.flipFront}`}>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 960px) 100vw, 33vw"
            className={styles.flipImage}
          />
        </div>
        <div className={`${styles.flipFace} ${styles.flipBack}`}>
          <span className={styles.flipKicker}>{label}</span>
          <h3>{title}</h3>
          <p>{desc}</p>
        </div>
      </div>
    </article>
  )
}

export default async function TentangKlinikPage() {
  const [about, content] = await Promise.all([
    getPublicAbout(),
    getPublicContent(),
  ])
  const tentang = content.tentang

  return (
    <>
      <Hero
        background={{
          src: tentang.heroBackgroundSrc,
          alt: tentang.heroBackgroundAlt,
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
          label: tentang.primaryCtaLabel,
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: '#filosofi',
          label: tentang.secondaryCtaLabel,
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
            {about.philosophyItems.map((item, idx) => (
              <AboutFlipCard
                key={`${item.title}-${idx}`}
                title={item.title}
                desc={item.desc}
                image={PHILOSOPHY_IMAGES[idx % PHILOSOPHY_IMAGES.length]}
                label="Filosofi"
              />
            ))}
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
                {about.visionFeatures.map((f, idx) => (
                  <AboutFlipCard
                    key={`${f.title}-${idx}`}
                    title={f.title}
                    desc={f.desc}
                    image={VISION_IMAGES[idx % VISION_IMAGES.length]}
                    label="Visi"
                  />
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      <CtaBanner content={content.global.ctaBanner} />
    </>
  )
}
