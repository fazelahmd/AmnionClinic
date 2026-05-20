import { ServiceIcon } from '@/components/public/ServiceIcon'
import type { IconName, ServiceTone } from '@/lib/data/services'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/SubServiceCard.module.css'

export interface SubServiceCardProps {
  title: string
  description: string
  icon: IconName
  tone: ServiceTone
}

export function SubServiceCard({ title, description, icon, tone }: SubServiceCardProps) {
  return (
    <article className={cn(styles.card, styles[tone])}>
      <div className={styles.icon}>
        <ServiceIcon name={icon} />
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.desc}>{description}</p>
    </article>
  )
}

export function SubServiceGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}
