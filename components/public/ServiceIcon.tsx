import {
  Armchair,
  Baby,
  BabyCarriage,
  BowlFood,
  Brain,
  Dna,
  Drop,
  Flower,
  FlowerLotus,
  Heart,
  HeartStraight,
  Monitor,
  MusicNotes,
  PersonArmsSpread,
  PersonSimpleTaiChi,
  Plant,
  RadioButton,
  ShieldCheck,
  Sparkle,
  Stethoscope,
  Sun,
  Syringe,
  Tree,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import type { IconName } from '@/lib/data/services'

interface ServiceIconProps {
  name: IconName
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'
  className?: string
}

const ICONS = {
  Armchair,
  Baby,
  BabyCarriage,
  BowlFood,
  Brain,
  Dna,
  Drop,
  Flower,
  FlowerLotus,
  Heart,
  HeartStraight,
  Monitor,
  MusicNotes,
  PersonArmsSpread,
  PersonSimpleTaiChi,
  Plant,
  RadioButton,
  ShieldCheck,
  Sparkle,
  Stethoscope,
  Sun,
  Syringe,
  Tree,
  UsersThree,
} as const

export function ServiceIcon({ name, weight = 'regular', className }: ServiceIconProps) {
  const Component = ICONS[name]
  if (!Component) return null
  return <Component weight={weight} className={className} />
}
