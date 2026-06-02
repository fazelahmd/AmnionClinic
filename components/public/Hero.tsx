import type { CSSProperties, ReactNode } from 'react'
import Image from 'next/image'
import {
  CalendarCheck,
} from '@phosphor-icons/react/dist/ssr'
import { ContentTitle } from '@/components/public/ContentTitle'
import type { HeroContent } from '@/lib/public-content/defaults'
import styles from '@/styles/components/Hero.module.css'

export interface HeroTrustItem {
  value: ReactNode
  label: string
}

export interface HeroRibbonItem {
  icon: ReactNode
  title: string
  desc: string
}

export interface HeroCta {
  label: string
  href: string
  icon?: ReactNode
}

export interface HeroBackground {
  src: string
  alt: string
  fit?: CSSProperties['objectFit']
  position?: CSSProperties['objectPosition']
}

export interface HeroProps {
  /** Background fullscreen, ideally a real clinic photo for the page context. */
  background: HeroBackground
  /** Mobile-specific background. Default memakai foto yang sama dengan desktop. */
  mobileBackground?: HeroBackground
  eyebrow: string
  title: ReactNode
  desc: string
  primaryCta: HeroCta
  secondaryCta?: HeroCta
  trust?: HeroTrustItem[]
  /** Strip gelap melengkung di bagian bawah hero. */
  ribbon?: HeroRibbonItem[]
  variant?: 'page' | 'home'
}

export function Hero({
  background,
  mobileBackground,
  eyebrow,
  title,
  variant = 'page',
}: HeroProps) {
  const hasMobileBackground = Boolean(mobileBackground)

  return (
    <section
      className={`${styles.hero} ${variant === 'home' ? styles.homeHero : styles.pageHero}`}
      aria-label="Hero"
    >
      <div className={styles.stage}>
        <div className={styles.bg}>
          <Image
            src={background.src}
            alt={background.alt}
            fill
            priority
            sizes="100vw"
            className={hasMobileBackground ? styles.desktopImage : undefined}
            style={{
              objectFit: background.fit,
              objectPosition: background.position,
            }}
          />
          {mobileBackground ? (
            <Image
              src={mobileBackground.src}
              alt={mobileBackground.alt}
              fill
              priority
              sizes="100vw"
              className={styles.mobileImage}
              style={{
                objectFit: mobileBackground.fit,
                objectPosition: mobileBackground.position,
              }}
            />
          ) : null}
        </div>

        <div className={styles.inner}>
          <div className={styles.content}>
            <div className={styles.eyebrowRow}>
              <span className="eyebrow">{eyebrow}</span>
            </div>

            <h1 className={styles.title}>{title}</h1>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Hero khusus Beranda — preset konten + foto klinik.
 * Halaman lain pakai komponen `<Hero>` langsung dengan background tematik.
 */
interface HomeHeroProps {
  content?: HeroContent
}

const DEFAULT_HOME_HERO: HeroContent = {
  backgroundSrc: '/images/hero-backgrounds/FO Amnion.jpg',
  backgroundAlt: 'Area resepsionis Amnion Clinic dengan tim front office',
  eyebrow: 'Mother · Child · Wellness',
  titleLines: ['Satu klinik', 'untuk ibu, anak,', 'dan'],
  accent: 'wellness.',
  desc:
    'Pendampingan kehamilan, tumbuh kembang anak, dan wellness yang personal, terkurasi, dan by appointment.',
}

export function HomeHero({ content = DEFAULT_HOME_HERO }: HomeHeroProps) {
  return (
    <Hero
      variant="home"
      background={{
        src: content.backgroundSrc,
        alt: content.backgroundAlt,
        fit: 'cover',
        position: 'center center',
      }}
      mobileBackground={{
        src: content.backgroundSrc,
        alt: content.backgroundAlt,
        fit: 'cover',
        position: 'center center',
      }}
      eyebrow={content.eyebrow}
      title={<ContentTitle lines={content.titleLines} accent={content.accent} />}
      desc={content.desc}
      primaryCta={{
        href: '#booking',
        label: 'Jadwalkan Kunjungan',
        icon: <CalendarCheck weight="regular" />,
      }}
      secondaryCta={{
        href: '#layanan',
        label: 'Lihat Semua Layanan',
      }}
    />
  )
}
