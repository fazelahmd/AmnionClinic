import type { ReactNode } from 'react'
import Image from 'next/image'
import {
  ArrowRight,
  CalendarCheck,
} from '@phosphor-icons/react/dist/ssr'
import { Button } from '@/components/ui/Button'
import styles from '@/styles/components/Hero.module.css'

export interface HeroTrustItem {
  /** Boleh berisi inline JSX (mis. `<span className="gold">K+</span>` setelah angka). */
  value: ReactNode
  label: string
}

export interface HeroCta {
  label: string
  href: string
  icon?: ReactNode
}

export interface HeroProps {
  /** Background fullscreen — masing-masing halaman pakai foto ruangannya sendiri. */
  background: { src: string; alt: string }
  /** Background khusus mobile. Default memakai kanvas vertikal Amnion. */
  mobileBackground?: { src: string; alt: string }
  eyebrow: string
  title: ReactNode
  desc: string
  primaryCta: HeroCta
  secondaryCta?: HeroCta
  /** Strip statistik di bawah CTA (mis. 3 item: keluarga / spesialis / rating). */
  trust?: HeroTrustItem[]
}

export function Hero({
  background,
  mobileBackground = {
    src: '/images/mobile-background.webp',
    alt: 'Ilustrasi lembut ibu dan anak Amnion Clinic',
  },
  eyebrow,
  title,
  desc,
  primaryCta,
  secondaryCta,
  trust,
}: HeroProps) {
  return (
    <section className={styles.hero} aria-label="Hero">
      <div className={styles.stage}>
        <div className={styles.bg}>
          <Image
            src={background.src}
            alt={background.alt}
            fill
            priority
            sizes="100vw"
            className={styles.desktopImage}
          />
          <Image
            src={mobileBackground.src}
            alt={mobileBackground.alt}
            fill
            priority
            sizes="100vw"
            className={styles.mobileImage}
          />
        </div>

        <div className={styles.inner}>
          <div className={styles.content}>
            <div className={styles.eyebrowRow}>
              <span className="eyebrow">{eyebrow}</span>
              <div className="rule" />
            </div>

            <h1 className={styles.title}>{title}</h1>

            <p className={styles.desc}>{desc}</p>

            <div className={styles.cta}>
              <Button href={primaryCta.href} variant="primary" size="xl">
                {primaryCta.icon}
                {primaryCta.label}
              </Button>
              {secondaryCta && (
                <Button href={secondaryCta.href} variant="surface" size="lg">
                  {secondaryCta.label}
                  {secondaryCta.icon}
                </Button>
              )}
            </div>

            {trust && trust.length > 0 && (
              <div className={styles.trust}>
                {trust.map((item, idx) => (
                  <span key={idx} style={{ display: 'contents' }}>
                    {idx > 0 && <span className={styles.trustDivider} aria-hidden />}
                    <div className={styles.trustItem}>
                      <div className="v">{item.value}</div>
                      <div className="l">{item.label}</div>
                    </div>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  )
}

/**
 * Hero khusus Beranda — preset konten + background `hero-main.jpeg`.
 * Halaman lain (layanan, dokter, kelas) pakai komponen `<Hero>` langsung
 * dengan foto ruangan masing-masing.
 */
export function HomeHero() {
  return (
    <Hero
      background={{
        src: '/images/hero-main.webp',
        alt: 'Lobby utama dan resepsionis Amnion Clinic',
      }}
      eyebrow="Mother · Child · Wellness"
      title={
        <>
          Satu klinik
          <br />
          untuk ibu, anak,
          <br />
          dan <span className="accent">wellness</span>.
        </>
      }
      desc="Pendampingan kehamilan, tumbuh kembang anak, dan wellness yang personal, terkurasi, dan by appointment."
      primaryCta={{
        href: '#booking',
        label: 'Jadwalkan Kunjungan',
        icon: <CalendarCheck weight="regular" />,
      }}
      secondaryCta={{
        href: '#layanan',
        label: 'Lihat Semua Layanan',
        icon: <ArrowRight weight="regular" />,
      }}
      trust={[
        {
          value: (
            <>
              15<span className="gold">K+</span>
            </>
          ),
          label: 'Keluarga dilayani',
        },
        { value: '12', label: 'Spesialis & terapis' },
        {
          value: (
            <>
              4.9<span className="gold-star"> ★</span>
            </>
          ),
          label: 'Rating pasien',
        },
      ]}
    />
  )
}
