import { useRef, useState, type CSSProperties } from 'react'
import { motion } from 'motion/react'

const steps = [
  { t: 'Look', c: 'silver', d: 'We sit with your team, read the code and follow the work. You get an honest picture of what to keep, fix and drop.' },
  { t: 'Prove', c: 'white', d: 'We pick one problem that matters and solve it for real, so you can judge us on something working.' },
  { t: 'Build', c: 'ember', d: 'We replace and connect the rest in small releases. Nothing goes dark while we do it.' },
  { t: 'Hand over', c: 'black', d: 'Your people run it. We leave documentation, training and a system they understand.' },
]
// 8 x 5 block pictures: '.' quiet, 'o' solid, '#' highlighted
const art = [
  '..oo.....oooo.o.oo#ooooo.oooo.oooo.ooo.o',
  '........' + '...oo...' + '...##...' + '...##...' + '..oooo..',
  '......#.' + '....#ooo' + '..#ooooo' + '#ooooooo' + 'oooooooo',
  '.oooooo.' + '...##...' + '...##...' + '...##...' + '.oooooo.',
]

export function Process() {
  const track = useRef<HTMLOListElement>(null)
  const [ends, setEnds] = useState({ start: true, end: false })
  const go = (d: number) => {
    const el = track.current!
    el.scrollBy({ left: d * (el.firstElementChild!.clientWidth + 20), behavior: 'smooth' })
  }
  const onScroll = () => {
    const el = track.current!
    setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }
  return (
    <section id="process" className="process cover" data-cover="light">
      <div className="wrap process-head">
        <h2>Four steps, each one worth having on its own.</h2>
        <div className="arrows">
          <button aria-label="Previous step" disabled={ends.start} onClick={() => go(-1)}><svg viewBox="0 0 20 20"><path d="m12 4-6 6 6 6" /></svg></button>
          <button aria-label="Next step" disabled={ends.end} onClick={() => go(1)}><svg viewBox="0 0 20 20"><path d="m8 4 6 6-6 6" /></svg></button>
        </div>
      </div>
      <ol className="track" ref={track} onScroll={onScroll} tabIndex={0} aria-label="How we work">
        {steps.map((s, i) => (
          <motion.li key={s.t} className={`card ${s.c}`} initial={{ opacity: 0, x: 120 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, delay: Math.min(i, 2) * 0.09, ease: [0.16, 1, 0.3, 1] }}>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
            <div className="art" aria-hidden="true">
              {[...art[i]].map((c, j) => <i key={j} className={c === '#' ? 'hot' : c === 'o' ? 'full' : ''} style={{ '--n': (j % 8) + Math.floor(j / 8) } as CSSProperties} />)}
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
