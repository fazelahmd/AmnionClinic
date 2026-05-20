import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/SectionHeader.module.css'

export interface SectionHeaderProps {
  eyebrow?: string
  title: ReactNode
  desc?: ReactNode
  /** Tata letak: stack (default), center, atau between (title kiri + desc/action kanan). */
  layout?: 'stack' | 'center' | 'between'
  /** Slot kanan saat layout=between, mis. tombol "Lihat semua". */
  action?: ReactNode
  /** Tema ivory untuk dark section. */
  ivory?: boolean
  className?: string
}

export function SectionHeader({
  eyebrow,
  title,
  desc,
  layout = 'stack',
  action,
  ivory,
  className,
}: SectionHeaderProps) {
  if (layout === 'between') {
    return (
      <div className={cn(styles.header, styles.between, className)}>
        <div className={styles.left}>
          {eyebrow && (
            <span className={cn('eyebrow', ivory && 'eyebrow-ivory')}>{eyebrow}</span>
          )}
          <div className={cn('rule', ivory && 'rule-ivory')} />
          <h2 className={cn(styles.title, ivory && styles.titleIvory)}>{title}</h2>
        </div>
        <div className={styles.right}>
          {desc && <p className={cn(styles.desc, ivory && styles.descIvory)}>{desc}</p>}
          {action}
        </div>
      </div>
    )
  }

  return (
    <div className={cn(styles.header, layout === 'center' && styles.center, className)}>
      {eyebrow && (
        <span className={cn('eyebrow', ivory && 'eyebrow-ivory')}>{eyebrow}</span>
      )}
      <div className={cn('rule', ivory && 'rule-ivory')} />
      <h2 className={cn(styles.title, ivory && styles.titleIvory)}>{title}</h2>
      {desc && <p className={cn(styles.desc, ivory && styles.descIvory)}>{desc}</p>}
    </div>
  )
}
