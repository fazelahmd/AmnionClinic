import {
  Baby,
  CalendarBlank,
  Compass,
  FlowerLotus,
  FlowerTulip,
  Hand,
  HandHeart,
  Heart,
  HouseSimple,
  Leaf,
  Lightbulb,
  Medal,
  ShieldCheck,
  Sparkle,
  Star,
  Stethoscope,
  Sun,
  Target,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import type { ComponentType } from 'react'

export const ABOUT_ICONS = {
  Heart,
  ShieldCheck,
  HouseSimple,
  Leaf,
  UsersThree,
  FlowerTulip,
  FlowerLotus,
  Target,
  Compass,
  Star,
  HandHeart,
  Hand,
  Lightbulb,
  Sparkle,
  Sun,
  Medal,
  CalendarBlank,
  Baby,
  Stethoscope,
} as const

export type AboutIconKey = keyof typeof ABOUT_ICONS

export const ABOUT_ICON_KEYS = Object.keys(ABOUT_ICONS) as AboutIconKey[]

export function isAboutIconKey(key: unknown): key is AboutIconKey {
  return typeof key === 'string' && key in ABOUT_ICONS
}

type IconComponent = ComponentType<{ weight?: string }>

export function resolveIcon(key: string | null | undefined): IconComponent {
  if (key && isAboutIconKey(key)) {
    return ABOUT_ICONS[key] as IconComponent
  }
  return Heart as IconComponent
}
