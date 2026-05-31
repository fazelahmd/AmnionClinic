'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import type { CSSProperties } from 'react'
import styles from '@/styles/components/Hero.module.css'

/* ── Letter-by-letter animated hero inspired by Webflow "Imagine" reference ── */

interface AnimatedHeroProps {
  backgroundSrc: string
  backgroundAlt: string
  mobileBackgroundSrc?: string
  mobileBackgroundAlt?: string
}

const LINE_1 = 'Welcome to'
const LINE_2 = 'Amnion Clinic.'
const SUBTITLE = 'Satu ruang untuk setiap fase keluarga — dari kehamilan, tumbuh kembang anak, hingga perawatan diri.'
const EYEBROW = 'Mother · Child · Wellness'

function LetterRow({
  text,
  delayOffset,
  visible,
  className,
}: {
  text: string
  delayOffset: number
  visible: boolean
  className?: string
}) {
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((char, i) => (
        <span
          key={`${char}-${i}`}
          className={styles.letter}
          style={
            {
              '--d': `${delayOffset + i * 55}ms`,
              animationPlayState: visible ? 'running' : 'paused',
            } as CSSProperties
          }
          aria-hidden
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  )
}

export function AnimatedHero({
  backgroundSrc,
  backgroundAlt,
  mobileBackgroundSrc,
  mobileBackgroundAlt,
}: AnimatedHeroProps) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Start animation after a small delay for page paint
    const timer = setTimeout(() => setVisible(true), 200)
    return () => clearTimeout(timer)
  }, [])

  const line2Offset = LINE_1.length * 55 + 200 // start after line1 + gap
  const subtitleDelay = line2Offset + LINE_2.length * 55 + 300

  return (
    <section ref={ref} className={styles.hero} aria-label="Hero">
      <div className={styles.stage}>
        <div className={styles.bg}>
          <Image
            src={backgroundSrc}
            alt={backgroundAlt}
            fill
            priority
            sizes="100vw"
            className={mobileBackgroundSrc ? styles.desktopImage : undefined}
            style={{ objectFit: 'cover', objectPosition: 'center center' }}
          />
          {mobileBackgroundSrc ? (
            <Image
              src={mobileBackgroundSrc}
              alt={mobileBackgroundAlt ?? backgroundAlt}
              fill
              priority
              sizes="100vw"
              className={styles.mobileImage}
              style={{ objectFit: 'cover', objectPosition: 'center center' }}
            />
          ) : null}
        </div>

        {/* Decorative background text */}
        <div className={styles.bgText} aria-hidden>
          Amnion
        </div>

        <div className={styles.inner}>
          <div className={styles.content}>
            <span
              className={styles.eyebrow}
              style={
                {
                  '--d': `${subtitleDelay - 100}ms`,
                  animationPlayState: visible ? 'running' : 'paused',
                } as CSSProperties
              }
            >
              {EYEBROW}
            </span>

            <h1 className={styles.title}>
              <LetterRow
                text={LINE_1}
                delayOffset={0}
                visible={visible}
                className={styles.titleLine1}
              />
              <LetterRow
                text={LINE_2}
                delayOffset={line2Offset}
                visible={visible}
                className={styles.titleLine2}
              />
            </h1>

            <p
              className={styles.desc}
              style={
                {
                  '--d': `${subtitleDelay}ms`,
                  animationPlayState: visible ? 'running' : 'paused',
                } as CSSProperties
              }
            >
              {SUBTITLE}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Homepage hero — wraps AnimatedHero with default clinic photo.
 */
export function HomeAnimatedHero() {
  return (
    <AnimatedHero
      backgroundSrc="/images/hero-backgrounds/Amnion-Hero-Section.webp"
      backgroundAlt="Resepsionis Amnion Clinic dengan logo emas dan bunga segar"
      mobileBackgroundSrc="/images/hero-backgrounds/Amnion-Hero-Section.webp"
      mobileBackgroundAlt="Resepsionis Amnion Clinic"
    />
  )
}
