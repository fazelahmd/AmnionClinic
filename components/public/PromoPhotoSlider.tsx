'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import styles from '@/styles/components/PromoCarousel.module.css'

interface PromoPhotoSliderProps {
  photos: string[]
  alt: string
  /** Interval auto-slide dalam ms. Default 4000. */
  autoplayMs?: number
  /** Nonaktifkan fokus keyboard untuk salinan marquee duplikat. */
  interactive?: boolean
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || !('matchMedia' in window)) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export function PromoPhotoSlider({
  photos,
  alt,
  autoplayMs = 4000,
  interactive = true,
}: PromoPhotoSliderProps) {
  const [index, setIndex] = useState(0)
  const [hoverPaused, setHoverPaused] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const count = photos.length
  const reducedMotion = useReducedMotion()

  const playing = count > 1 && !hoverPaused && !userPaused && !reducedMotion

  const goPrev = useCallback(() => {
    setIndex((i) => (i - 1 + count) % count)
  }, [count])

  const goNext = useCallback(() => {
    setIndex((i) => (i + 1) % count)
  }, [count])

  const goTo = useCallback((i: number) => {
    setIndex(i)
  }, [])

  function pauseFromUserInteraction() {
    setUserPaused(true)
  }

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count)
    }, autoplayMs)
    return () => window.clearInterval(id)
  }, [playing, count, autoplayMs])

  // Pause when tab is hidden — saves CPU and avoids skipping forward when user returns.
  useEffect(() => {
    if (count <= 1) return
    function onVisibilityChange() {
      setHoverPaused(document.hidden)
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [count])

  return (
    <div
      className={styles.photo}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onTouchStart={pauseFromUserInteraction}
      onClick={pauseFromUserInteraction}
    >
      <div
        className={styles.track}
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {photos.map((src, i) => (
          <div key={`${src}-${i}`} className={styles.slide}>
            <Image
              src={src}
              alt={count > 1 ? `${alt} — foto ${i + 1} dari ${count}` : alt}
              fill
              sizes="(max-width: 720px) 86vw, (max-width: 1240px) 44vw, 400px"
              className={styles.photoImg}
              priority={i === 0}
            />
          </div>
        ))}
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              pauseFromUserInteraction()
              goPrev()
            }}
            className={`${styles.navBtn} ${styles.navBtnPrev}`}
            aria-label="Foto sebelumnya"
            tabIndex={interactive ? undefined : -1}
          >
            <CaretLeft weight="bold" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              pauseFromUserInteraction()
              goNext()
            }}
            className={`${styles.navBtn} ${styles.navBtnNext}`}
            aria-label="Foto berikutnya"
            tabIndex={interactive ? undefined : -1}
          >
            <CaretRight weight="bold" />
          </button>

          <div className={styles.counter} aria-hidden>
            {index + 1} / {count}
          </div>

          <div className={styles.dots} role="tablist" aria-label="Pilih foto">
            {photos.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Foto ${i + 1}`}
                onClick={(e) => {
                  e.stopPropagation()
                  pauseFromUserInteraction()
                  goTo(i)
                }}
                className={`${styles.dot} ${i === index ? styles.dotActive : ''}`}
                tabIndex={interactive ? undefined : -1}
              />
            ))}
          </div>

          <div
            key={`${index}-${playing}`}
            className={`${styles.progressBar} ${playing ? styles.progressBarRun : ''}`}
            style={{ animationDuration: `${autoplayMs}ms` }}
            aria-hidden
          />
        </>
      ) : null}
    </div>
  )
}
