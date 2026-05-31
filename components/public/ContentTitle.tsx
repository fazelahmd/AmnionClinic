import type { ReactNode } from 'react'

interface ContentTitleProps {
  lines: string[]
  accent?: string
  accentColor?: string
}

export function ContentTitle({ lines, accent, accentColor }: ContentTitleProps): ReactNode {
  const visibleLines = lines.filter(Boolean)
  return (
    <>
      {visibleLines.map((line, index) => (
        <span key={`${line}-${index}`}>
          {line}
          {(index < visibleLines.length - 1 || accent) && <br />}
        </span>
      ))}
      {accent ? (
        <span className={accentColor ? undefined : 'accent'} style={accentColor ? { color: accentColor } : undefined}>
          {accent}
        </span>
      ) : null}
    </>
  )
}
