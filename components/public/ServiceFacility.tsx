import Image from 'next/image'
import { ServiceIcon } from '@/components/public/ServiceIcon'
import type { FacilityFeature, ServiceTone } from '@/lib/data/services'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/ServiceFacility.module.css'

const toneIc: Record<ServiceTone, string> = {
  rose: 'icRose',
  sage: 'icSage',
  champagne: 'icChampagne',
}

export interface ServiceFacilityProps {
  eyebrow: string
  title: { lines: string[] }
  desc: string
  image: { src: string; alt: string }
  features: FacilityFeature[]
  tone: ServiceTone
  /** Photo column muncul di kanan (default) atau kiri. */
  imageSide?: 'left' | 'right'
}

export function ServiceFacility({
  eyebrow,
  title,
  desc,
  image,
  features,
  tone,
  imageSide = 'right',
}: ServiceFacilityProps) {
  return (
    <div className={cn(styles.grid, imageSide === 'left' && styles.gridReverse)}>
      <div className={styles.content}>
        <div className={styles.headStack}>
          <span className="eyebrow">{eyebrow}</span>
          <div className="rule" />
          <h2 className={styles.title}>
            {title.lines.map((line, i) => (
              <span key={i}>
                {line}
                {i < title.lines.length - 1 && <br />}
              </span>
            ))}
          </h2>
        </div>
        <p className={styles.desc}>{desc}</p>

        <div className={styles.featureList}>
          {features.map((f) => (
            <div key={f.title} className={styles.featureRow}>
              <div
                className={cn(
                  styles.featureIc,
                  styles[toneIc[f.tone ?? tone] as keyof typeof styles],
                )}
              >
                <ServiceIcon name={f.icon} />
              </div>
              <div className={styles.featureText}>
                <h4>{f.title}</h4>
                <p>{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.image}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>
    </div>
  )
}
