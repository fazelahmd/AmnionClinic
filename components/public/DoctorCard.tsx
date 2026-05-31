'use client'

import Image from 'next/image'
import type { SpecType } from '@prisma/client'
import { CalendarCheck, User } from '@phosphor-icons/react/dist/ssr'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SPEC_CONFIG } from '@/lib/data/doctor-spec'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/DoctorCard.module.css'

export type DoctorTone = 'rose' | 'sage' | 'champagne'

export interface DoctorSchedule {
  day: string
  time: string
}

export interface DoctorCardData {
  id: string
  name: string
  role: string
  badge: string
  tone: DoctorTone
  specType: SpecType
  schedules: DoctorSchedule[]
  photoUrl?: string | null
}

const toneToBadge: Record<DoctorTone, BadgeVariant> = {
  rose: 'rose',
  sage: 'sage',
  champagne: 'champagne',
}

export function DoctorCard({
  id,
  name,
  badge,
  tone,
  specType,
  schedules,
  photoUrl,
}: DoctorCardData) {
  const bgClass = styles[SPEC_CONFIG[specType].bgClass]
  const unoptimizedPhoto = photoUrl?.startsWith('http') ?? false

  return (
    <article className={cn(styles.card, bgClass)}>
      {/* Image wrapper with hover blocks */}
      <div className={styles.imageWrap}>
        <div className={styles.photo}>
          {photoUrl ? (
            <div className={styles.portraitFrame}>
              <Image
                src={photoUrl}
                alt={`Foto ${name}`}
                fill
                sizes="(max-width: 720px) 100vw, 320px"
                className={styles.portrait}
                unoptimized={unoptimizedPhoto}
              />
            </div>
          ) : (
            <>
              <div className={styles.stripes} aria-hidden />
              <User weight="fill" className={styles.silhouette} aria-hidden />
            </>
          )}
        </div>

        {/* Colored blocks that animate in on hover */}
        <div className={cn(styles.block, styles.block1)} aria-hidden />
        <div className={cn(styles.block, styles.block2)} aria-hidden />
        <div className={cn(styles.block, styles.block3)} aria-hidden />

        {/* Hover info panel — name, badge, schedule inside the overlay */}
        <div className={styles.hoverInfo}>
          <Badge variant={toneToBadge[tone]}>{badge}</Badge>
          <div className={styles.hoverName}>{name}</div>
          {schedules.length > 0 && (
            <div className={styles.hoverSchedule}>
              {schedules.map((s) => (
                <div key={`${s.day}-${s.time}`} className={styles.hoverChip}>
                  <span className={styles.hoverDay}>{s.day}</span>
                  <span className={styles.hoverTime}>{s.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Only buttons below the card */}
      <div className={styles.cap}>
        <div className={styles.bodyCta}>
          <Button href={`/dokter/${id}`} variant="secondary" size="sm" full>
            Detail Dokter
          </Button>
          <Button
            href={`/booking?dokter=${id}`}
            variant="primary"
            size="sm"
            full
          >
            <CalendarCheck weight="regular" />
            Buat Janji
          </Button>
        </div>
      </div>
    </article>
  )
}

export function DoctorGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}
