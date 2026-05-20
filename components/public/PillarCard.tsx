import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, CheckCircle } from '@phosphor-icons/react/dist/ssr'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/PillarCard.module.css'

export type PillarTone = 'rose' | 'sage' | 'champagne'

export interface PillarCardProps {
  number: string
  tone: PillarTone
  badge: string
  title: string
  description: string
  items: string[]
  linkLabel: string
  href: string
  icon: ReactNode
}

const toneToBadge: Record<PillarTone, BadgeVariant> = {
  rose: 'rose',
  sage: 'sage',
  champagne: 'champagne',
}

export function PillarCard({
  number,
  tone,
  badge,
  title,
  description,
  items,
  linkLabel,
  href,
  icon,
}: PillarCardProps) {
  return (
    <Link href={href} className={cn(styles.pillar, styles[tone])}>
      <span className={styles.num}>{number}</span>
      <div className={styles.icon}>{icon}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s3)' }}>
        <Badge variant={toneToBadge[tone]} style={{ alignSelf: 'flex-start' }}>
          {badge}
        </Badge>
        <h3 className={styles.title}>{title}</h3>
      </div>
      <p className={styles.desc}>{description}</p>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item}>
            <CheckCircle weight="fill" />
            {item}
          </li>
        ))}
      </ul>
      <span className={styles.link}>
        {linkLabel}
        <ArrowRight weight="regular" />
      </span>
    </Link>
  )
}

export function PillarGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}
