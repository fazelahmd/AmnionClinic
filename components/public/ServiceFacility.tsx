import Image from 'next/image'
import type { FacilityFeature, ServiceTone } from '@/lib/data/services'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/ServiceFacility.module.css'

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
    <div
      className={cn(
        styles.grid,
        styles[`tone_${tone}` as keyof typeof styles],
        imageSide === 'left' && styles.gridReverse,
      )}
    >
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
      </div>

      <article className={styles.image} tabIndex={0}>
        <div className={styles.imageInner}>
          <div className={cn(styles.imageFace, styles.imageFront)}>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={styles.imagePhoto}
            />
          </div>
          <div className={cn(styles.imageFace, styles.imageBack)}>
            <span className={styles.imageKicker}>Fasilitas</span>
            <div className={styles.imageFeatureList}>
              {features.slice(0, 3).map((f, index) => (
                <div key={f.title} className={styles.imageFeature}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  )
}
