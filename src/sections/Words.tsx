import type { CSSProperties } from 'react'

/** Splits a line into words that rise into place when an ancestor gets `.on`. */
export function Words({ text }: { text: string }) {
  return (
    <>
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((w, i) => (
          <span key={i}><span className="w"><span style={{ '--i': i } as CSSProperties}>{w}</span></span>{' '}</span>
        ))}
      </span>
    </>
  )
}
