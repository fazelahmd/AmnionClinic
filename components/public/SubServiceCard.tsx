import Image from 'next/image'
import type { ServiceTone } from '@/lib/data/services'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/SubServiceCard.module.css'

export interface SubServiceCardProps {
  title: string
  description: string
  tone: ServiceTone
  imageSrc?: string
  imageAlt?: string
}

function splitTitle(title: string): { lead: string; tail: string } {
  const [lead = title, ...rest] = title.trim().split(/\s+/)
  return { lead, tail: rest.join(' ') }
}

export function SubServiceCard({
  title,
  description,
  tone,
  imageSrc,
  imageAlt,
}: SubServiceCardProps) {
  const { lead, tail } = splitTitle(title)

  return (
    <article className={cn(styles.card, styles[tone])} tabIndex={0}>
      <div className={styles.media}>
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={imageAlt || title}
            fill
            sizes="(max-width: 1024px) 50vw, 33vw"
            className={styles.image}
          />
        ) : (
          <div className={styles.placeholder} aria-hidden />
        )}
      </div>

      <div className={styles.overlay} aria-hidden />

      <div className={styles.borderPanel}>
        <div className={styles.hoverContent}>
          <div className={styles.hoverHead}>
            <span className={styles.hoverKicker}>Layanan</span>
            <h3 className={styles.hoverTitle}>
              <span className={styles.titleLight}>{lead}</span>
              {tail ? ` ${tail}` : null}
            </h3>
          </div>
          <p className={styles.hoverDesc}>{description}</p>
        </div>
      </div>

      <div className={styles.titleLayer} aria-hidden>
        <span className={styles.kicker}>Layanan</span>
        <h3 className={styles.title}>
          <span className={styles.titleLight}>{lead}</span>
          {tail ? ` ${tail}` : null}
        </h3>
      </div>
    </article>
  )
}

export function SubServiceGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}
