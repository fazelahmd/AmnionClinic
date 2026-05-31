import styles from '@/styles/components/WavyDivider.module.css'
import { cn } from '@/lib/utils'

interface WavyDividerProps {
  /** Where the wave sits relative to its parent section. */
  position?: 'top' | 'bottom'
  /** Wave fill color. Defaults to the cream background so it blends with the section above. */
  color?: string
  /** Flip the wave horizontally for visual variety. */
  flip?: boolean
  /** Additional CSS class. */
  className?: string
}

/**
 * Organic wavy SVG divider inspired by the Tiny Ladder reference design.
 * Place inside a section with `position: relative`.
 *
 * The wave is filled with the background color of the section ABOVE,
 * creating a smooth organic transition into the dark section below.
 */
export function WavyDivider({
  position = 'top',
  color = 'var(--bg)',
  flip = false,
  className,
}: WavyDividerProps) {
  return (
    <div
      className={cn(
        styles.wave,
        position === 'top' ? styles.top : styles.bottom,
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
          d="M0,64 C180,120 360,0 540,48 C720,96 900,16 1080,56 C1260,96 1380,32 1440,48 L1440,120 L0,120 Z"
          fill={color}
        />
      </svg>
    </div>
  )
}
