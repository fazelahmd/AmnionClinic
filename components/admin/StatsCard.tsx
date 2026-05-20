import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/admin/StatsCard.module.css'

export type StatsTone = 'rose' | 'sage' | 'champagne' | 'gold' | 'neutral'

export interface StatsCardProps {
  label: string
  value: string | number
  icon?: ReactNode
  hint?: string
  tone?: StatsTone
}

const toneClass: Record<StatsTone, string> = {
  rose: styles.toneRose,
  sage: styles.toneSage,
  champagne: styles.toneChampagne,
  gold: styles.toneGold,
  neutral: styles.toneNeutral,
}

export function StatsCard({
  label,
  value,
  icon,
  hint,
  tone = 'neutral',
}: StatsCardProps) {
  return (
    <article className={cn(styles.card, toneClass[tone])}>
      <header className={styles.head}>
        <span className={styles.label}>{label}</span>
        {icon ? <span className={styles.icon}>{icon}</span> : null}
      </header>
      <div className={styles.value}>{value}</div>
      {hint ? <p className={styles.hint}>{hint}</p> : null}
    </article>
  )
}

export function StatsGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}
