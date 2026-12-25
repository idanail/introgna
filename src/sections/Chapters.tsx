import type { CSSProperties } from 'react'
import { chapters } from './content'
import { Words } from './Words'

export function Chapters({ active }: { active: number }) {
  return chapters.map((c, i) => (
    <section key={c.id} id={c.id} data-form className={`chapter ${c.tone} ${c.side} ${active === i + 2 ? 'on' : ''}`} aria-labelledby={`${c.id}-t`}>
      <div className="pin">
        <div className="chapter-text">
          <p className="service rise">{c.name}</p>
          <h2 id={`${c.id}-t`}><Words text={c.title} /></h2>
          <p className="body rise" style={{ '--d': 1 } as CSSProperties}>{c.body}</p>
          <ul>
            {c.list.map((t, j) => <li key={t} className="rise" style={{ '--d': j + 2 } as CSSProperties}>{t}</li>)}
          </ul>
        </div>
      </div>
    </section>
  ))
}
