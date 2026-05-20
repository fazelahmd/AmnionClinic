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
  role,
  badge,
  tone,
  specType,
  schedules,
  photoUrl,
}: DoctorCardData) {
  const bgClass = styles[SPEC_CONFIG[specType].bgClass]

  return (
    <article className={styles.card}>
      <div className={cn(styles.photo, bgClass)}>
        {photoUrl ? (
          <div className={styles.portraitFrame}>
            <Image
              src={photoUrl}
              alt={`Foto ${name}`}
              fill
              sizes="(max-width: 720px) 100vw, 320px"
              className={styles.portrait}
            />
          </div>
        ) : (
          <>
            <div className={styles.stripes} aria-hidden />
            <User weight="fill" className={styles.silhouette} aria-hidden />
            <span className={styles.photoLabel}>[ FOTO DOKTER · 3:4 ]</span>
          </>
        )}
      </div>
      <div className={styles.body}>
        <div className={styles.bodyHead}>
          <Badge variant={toneToBadge[tone]} style={{ alignSelf: 'flex-start' }}>
            {badge}
          </Badge>
          <div className={styles.name}>{name}</div>
          <div className={styles.role}>{role}</div>
        </div>

        <div className={styles.scheduleGrid}>
          {schedules.map((s) => (
            <div key={`${s.day}-${s.time}`} className={styles.chip}>
              <span className="day">{s.day}</span>
              <span className="time">{s.time}</span>
            </div>
          ))}
        </div>

        <div className={styles.bodyCta}>
          <Button
            href={`/booking?dokter=${id}`}
            variant="secondary"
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
