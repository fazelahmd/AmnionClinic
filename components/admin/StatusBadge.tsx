import type { BookingStatus } from '@prisma/client'
import styles from '@/styles/components/admin/StatusBadge.module.css'

const LABEL: Record<BookingStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  REJECTED: 'Rejected',
  COMPLETED: 'Completed',
}

const TONE_CLASS: Record<BookingStatus, string> = {
  PENDING: styles.pending,
  CONFIRMED: styles.confirmed,
  REJECTED: styles.rejected,
  COMPLETED: styles.completed,
}

interface StatusBadgeProps {
  status: BookingStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const sizeClass = size === 'md' ? styles.md : styles.sm
  return (
    <span className={`${styles.badge} ${TONE_CLASS[status]} ${sizeClass}`}>
      {LABEL[status]}
    </span>
  )
}
