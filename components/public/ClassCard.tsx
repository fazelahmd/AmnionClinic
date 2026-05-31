import type { ReactNode } from 'react'
import Image from 'next/image'
import { Calendar, Clock, Users, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { cn, whatsappUrl } from '@/lib/utils'
import styles from '@/styles/components/ClassCard.module.css'

export type ClassTone = 'rose' | 'sage' | 'champagne'

export interface ClassCardData {
  id: string
  title: string
  description: string
  badge: string
  tone: ClassTone
  scheduleDay: string
  scheduleTime: string
  quota: number | string
  /** Harga dalam rupiah; 0 = gratis. */
  price: number
  priceOld?: number | null
  imageLabel: string
  imageIcon: ReactNode
  /** Foto cover kelas. Jika ada, menggantikan gradient placeholder. */
  photoUrl?: string | null
  /** Override default WhatsApp-prefill register link. */
  registerHref?: string
}

const toneToImg: Record<ClassTone, string> = {
  rose: 'imgRose',
  sage: 'imgSage',
  champagne: 'imgChampagne',
}

const toneToBadge: Record<ClassTone, BadgeVariant> = {
  rose: 'rose',
  sage: 'sage',
  champagne: 'champagne',
}

function formatPriceShort(amount: number): { value: string; unit: string } {
  if (amount >= 1_000_000) {
    return { value: `Rp ${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}`, unit: 'jt' }
  }
  if (amount >= 1_000) {
    return { value: `Rp ${Math.round(amount / 1_000)}`, unit: 'K' }
  }
  return { value: `Rp ${amount}`, unit: '' }
}

export function ClassCard({
  id,
  title,
  description,
  badge,
  tone,
  scheduleDay,
  scheduleTime,
  quota,
  price,
  priceOld,
  imageLabel,
  imageIcon,
  photoUrl,
  registerHref,
}: ClassCardData) {
  const priceFmt = price > 0 ? formatPriceShort(price) : null
  const priceOldFmt = priceOld && priceOld > 0 ? formatPriceShort(priceOld) : null

  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER ?? '6287778108320'
  const defaultRegister = whatsappUrl(
    waNumber,
    `Halo Amnion Clinic, saya ingin mendaftar kelas "${title}".`,
  )
  const href = registerHref ?? defaultRegister
  const isExternal = href.startsWith('http')

  return (
    <article className={styles.card} id={id}>
      <div
        className={cn(
          styles.img,
          styles[toneToImg[tone] as keyof typeof styles],
          photoUrl && styles.imgHasPhoto,
        )}
      >
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={title}
            fill
            sizes="(max-width: 1024px) 100vw, 33vw"
            className={styles.imgPhoto}
          />
        ) : (
          <>
            <div className={styles.imgStripes} aria-hidden />
            <span className={styles.imgIcon}>{imageIcon}</span>
            <span className={styles.imgLabel}>{imageLabel}</span>
          </>
        )}

        {/* Hover overlay */}
        <div className={styles.imgOverlay} aria-hidden />

        {/* Date badge — appears on hover */}
        <div className={styles.imgDate}>
          {scheduleDay}
        </div>
      </div>

      <div className={styles.body}>
        <Badge variant={toneToBadge[tone]} style={{ alignSelf: 'flex-start' }}>
          {badge}
        </Badge>
        <h3 className={styles.title}>{title}</h3>
        <p className={cn(styles.desc, styles.descSlide)}>{description}</p>

        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <Calendar weight="regular" />
            {scheduleDay}
          </span>
          <span className={styles.metaItem}>
            <Clock weight="regular" />
            {scheduleTime}
          </span>
          <span className={styles.metaItem}>
            <Users weight="regular" />
            {typeof quota === 'number' ? `${quota} slot` : quota}
          </span>
        </div>
      </div>

      <div className={styles.footer}>
        {priceFmt ? (
          <span className={styles.price}>
            {priceFmt.value}
            {priceFmt.unit && <span className={styles.priceUnit}>{priceFmt.unit}</span>}
            {priceOldFmt && (
              <span className={styles.priceOld}>
                {priceOldFmt.value}
                {priceOldFmt.unit}
              </span>
            )}
          </span>
        ) : (
          <span className={styles.priceFree}>Gratis</span>
        )}
        <Button
          href={href}
          variant="primary"
          size="sm"
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
        >
          {isExternal && <WhatsappLogo weight="fill" />}
          Daftar
        </Button>
      </div>
    </article>
  )
}

export function ClassGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}
