'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from '@phosphor-icons/react/dist/ssr'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/PillarCard.module.css'

export type PillarTone = 'rose' | 'sage' | 'champagne'

export interface PillarCardProps {
  number: string
  tone: PillarTone
  badge: string
  title: string
  description: string
  items: readonly string[]
  linkLabel: string
  href: string
  icon: ReactNode
  image?: string
}

const toneToImage: Record<PillarTone, string> = {
  rose: '/images/nature-view-room.webp',
  sage: '/images/child-room-full-view.webp',
  champagne: '/images/lounge3.webp',
}

function PillarPanel({
  tone,
  title,
  description,
  linkLabel,
  href,
  image,
  isExpanded,
  onHover,
  onLeave,
}: PillarCardProps & {
  isExpanded: boolean
  onHover: () => void
  onLeave: () => void
}) {
  const imgSrc = image ?? toneToImage[tone]
  const toneClass = styles[`tone_${tone}` as keyof typeof styles]

  return (
    <Link
      href={href}
      className={cn(styles.panel, toneClass, isExpanded && styles.expanded)}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    >
      {/* Background image */}
      <div className={styles.panelBg}>
        <Image
          src={imgSrc}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className={styles.panelImage}
        />
      </div>

      {/* Overlay */}
      <div className={styles.panelOverlay} />

      {/* Content */}
      <div className={styles.panelContent}>
        <div className={styles.panelLabel}>{title}</div>
        <h2 className={styles.panelHeading}>
          {title.split(/\s+/).map((word, i) => (
            <span key={i}>
              {word}
              <br />
            </span>
          ))}
        </h2>
        <div className={styles.panelLine} />

        {/* Expanded description */}
        <div className={styles.panelDesc}>
          <p>{description}</p>
          <span className={styles.panelLink}>
            {linkLabel}
            <ArrowRight weight="regular" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function PillarGrid({ children }: { children: ReactNode }) {
  // Not used in accordion mode, kept for API compatibility
  return <>{children}</>
}

export function PillarAccordion({
  pillars,
}: {
  pillars: PillarCardProps[]
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  return (
    <div className={styles.accordion}>
      {pillars.map((pillar, index) => (
        <PillarPanel
          key={pillar.tone}
          {...pillar}
          isExpanded={hoveredIndex === index}
          onHover={() => setHoveredIndex(index)}
          onLeave={() => setHoveredIndex(null)}
        />
      ))}
    </div>
  )
}

// Keep the old PillarCard export for backward compatibility in other pages
export function PillarCard(props: PillarCardProps) {
  return (
    <PillarPanel
      {...props}
      isExpanded={false}
      onHover={() => {}}
      onLeave={() => {}}
    />
  )
}
