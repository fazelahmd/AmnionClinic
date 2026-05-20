'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import styles from '@/styles/components/PromoCarousel.module.css'

interface PromoMarqueeProps {
  children: ReactNode
  /** Kecepatan auto-scroll dalam pixel per detik. Default lembut: 35. */
  pxPerSec?: number
}

export function PromoMarquee({ children, pxPerSec = 35 }: PromoMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [stickyPaused, setStickyPaused] = useState(false)

  // Measure exact half-track width (= one set) and set CSS vars for animation.
  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    function measure() {
      if (!el) return
      const totalChildren = el.children.length
      if (totalChildren < 2) return
      const halfIdx = Math.floor(totalChildren / 2)
      const marker = el.children[halfIdx] as HTMLElement | undefined
      if (!marker) return
      const shiftPx = marker.offsetLeft
      if (shiftPx <= 0) return
      el.style.setProperty('--marquee-shift', `-${shiftPx}px`)
      el.style.setProperty('--marquee-dur', `${Math.max(20, shiftPx / pxPerSec)}s`)
    }

    measure()
    const ro = new ResizeObserver(() => measure())
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [pxPerSec, children])

  return (
    <div
      className={`${styles.marquee} ${stickyPaused ? styles.marqueePaused : ''}`}
      onClick={() => setStickyPaused(true)}
      onTouchStart={() => setStickyPaused(true)}
    >
      <div ref={trackRef} className={styles.marqueeTrack}>
        {children}
      </div>
    </div>
  )
}
