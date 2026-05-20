import {
  Baby,
  BowlFood,
  HeartStraight,
  PersonSimpleRun,
  PersonSimpleTaiChi,
  VideoCamera,
} from '@phosphor-icons/react/dist/ssr'
import type { ClassIconName } from '@/lib/data/classes'

const ICONS = {
  Baby,
  BowlFood,
  HeartStraight,
  PersonSimpleRun,
  PersonSimpleTaiChi,
  VideoCamera,
} as const

interface ClassIconProps {
  name: ClassIconName
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'
  className?: string
}

export function ClassIcon({ name, weight = 'fill', className }: ClassIconProps) {
  const Component = ICONS[name]
  if (!Component) return null
  return <Component weight={weight} className={className} />
}
