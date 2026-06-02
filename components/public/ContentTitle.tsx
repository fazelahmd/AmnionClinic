import type { ReactNode } from 'react'

interface ContentTitleProps {
  lines: string[]
  accent?: string
}

export function ContentTitle({ lines, accent }: ContentTitleProps): ReactNode {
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
        <span className="accent">
          {accent}
        </span>
      ) : null}
    </>
  )
}
