import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/Badge.module.css'

export type BadgeVariant =
  | 'rose'
  | 'sage'
  | 'champagne'
  | 'gold'
  | 'neutral'
  | 'ivory'
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'completed'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  icon?: ReactNode
}

const variantClass: Record<BadgeVariant, string> = {
  rose: styles.rose,
  sage: styles.sage,
  champagne: styles.champagne,
  gold: styles.gold,
  neutral: styles.neutral,
  ivory: styles.ivory,
  pending: styles.pending,
  confirmed: styles.confirmed,
  rejected: styles.rejected,
  completed: styles.completed,
}

export function Badge({ variant = 'rose', icon, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cn(styles.badge, variantClass[variant], className)} {...rest}>
      {icon}
      {children}
    </span>
  )
}
