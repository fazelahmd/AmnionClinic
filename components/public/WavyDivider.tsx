import styles from '@/styles/components/WavyDivider.module.css'
import { cn } from '@/lib/utils'

interface WavyDividerProps {
  /** Where the wave sits relative to its parent section. */
  position?: 'top' | 'bottom'
  /** Wave fill color. Defaults to the cream background so it blends with the section above. */
  color?: string
  /** Flip the wave horizontally for visual variety. */
  flip?: boolean
  /** Pull the wave outside the section so it becomes the organic edge of the filled area. */
  attached?: boolean
  /** Additional CSS class. */
  className?: string
}

/**
 * Organic wavy SVG divider inspired by the Tiny Ladder reference design.
 * Place inside a section with `position: relative`.
 *
 * The wave is filled by the caller so the divider can either carve a soft
 * transition or sit naturally inside a colored section.
 */
export function WavyDivider({
  position = 'top',
  color = 'var(--bg)',
  flip = false,
  attached = false,
  className,
}: WavyDividerProps) {
  return (
    <div
      className={cn(
        styles.wave,
        position === 'top' ? styles.top : styles.bottom,
        attached && position === 'top' && styles.attachedTop,
        flip && styles.flip,
        className,
      )}
      aria-hidden
    >
      <svg
        viewBox="0 0 1440 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className={styles.svg}
      >
        <path
          d="M0,76 C96,56 184,30 306,42 C438,55 510,104 664,92 C808,81 890,34 1038,42 C1166,49 1268,94 1440,68 L1440,120 L0,120 Z"
          fill={color}
        />
      </svg>
    </div>
  )
}
