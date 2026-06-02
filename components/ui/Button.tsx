import { forwardRef } from 'react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/Button.module.css'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'champagne'
  | 'surface'
  | 'ivory'
  | 'ivory-solid'
  | 'whatsapp'
  | 'success'
  | 'danger'

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl'

type BaseProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  pill?: boolean
  full?: boolean
  iconOnly?: boolean
  className?: string
  children?: ReactNode
}

type ButtonAsButton = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
type ButtonAsLink = BaseProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string }

export type ButtonProps = ButtonAsButton | ButtonAsLink

const variantClass: Record<ButtonVariant, string> = {
  primary: styles.primary,
  secondary: styles.secondary,
  ghost: styles.ghost,
  champagne: styles.champagne,
  surface: styles.surface,
  ivory: styles.ivory,
  'ivory-solid': styles.ivorySolid,
  whatsapp: styles.whatsapp,
  success: styles.success,
  danger: styles.danger,
}

const sizeClass: Record<ButtonSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
  xl: styles.xl,
}

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(
  props,
  ref,
) {
  const {
    variant = 'primary',
    size = 'md',
    pill,
    full,
    iconOnly,
    className,
    children,
    ...rest
  } = props

  const classes = cn(
    styles.btn,
    variantClass[variant],
    sizeClass[size],
    pill && styles.pill,
    full && styles.full,
    iconOnly && styles.iconOnly,
    className,
  )

  const buttonContent = (
    <>
      <span className={styles.insideBlock} aria-hidden="true" />
      <span className={styles.textWrapper}>
        <span className={styles.buttonLine} aria-hidden="true" />
        <span className={styles.label}>{children}</span>
      </span>
    </>
  )

  if ('href' in props && props.href) {
    const { href, ...anchorRest } = rest as AnchorHTMLAttributes<HTMLAnchorElement>
    const isExternal = /^(https?:)?\/\//.test(href ?? '') || href?.startsWith('mailto:') || href?.startsWith('tel:')

    if (isExternal) {
      return (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          href={href!}
          className={classes}
          {...anchorRest}
        >
          {buttonContent}
        </a>
      )
    }

    return (
      <Link
        ref={ref as Ref<HTMLAnchorElement>}
        href={href!}
        className={classes}
        {...anchorRest}
      >
        {buttonContent}
      </Link>
    )
  }

  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      className={classes}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {buttonContent}
    </button>
  )
})
