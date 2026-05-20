import type { HTMLAttributes } from 'react'
import Image from 'next/image'
import { cn, getInitials } from '@/lib/utils'
import styles from '@/styles/components/Avatar.module.css'

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl'
export type AvatarTone = 'rose' | 'sage' | 'champagne' | 'neutral'

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  src?: string | null
  alt?: string
  /** Nama lengkap — dipakai untuk inisial fallback. */
  name?: string
  /** Inisial eksplisit (override `name`). */
  initials?: string
  size?: AvatarSize
  tone?: AvatarTone
}

const sizeClass: Record<AvatarSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
  xl: styles.xl,
}

const sizePx: Record<AvatarSize, number> = {
  sm: 32,
  md: 44,
  lg: 60,
  xl: 80,
}

const toneClass: Record<AvatarTone, string> = {
  rose: styles.rose,
  sage: styles.sage,
  champagne: styles.champagne,
  neutral: styles.neutral,
}

export function Avatar({
  src,
  alt,
  name,
  initials,
  size = 'md',
  tone = 'rose',
  className,
  ...rest
}: AvatarProps) {
  const label = initials ?? (name ? getInitials(name) : '')

  return (
    <span
      role="img"
      aria-label={alt ?? name ?? 'avatar'}
      className={cn(styles.avatar, sizeClass[size], toneClass[tone], className)}
      {...rest}
    >
      {src ? (
        <Image
          src={src}
          alt={alt ?? name ?? ''}
          width={sizePx[size]}
          height={sizePx[size]}
        />
      ) : (
        label
      )}
    </span>
  )
}
