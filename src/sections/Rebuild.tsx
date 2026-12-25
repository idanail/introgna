import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

const rows = [
  ['10482', 'Alder & Finch', 'Late', '€4,120'],
  ['10483', 'Brightwater', 'Shipped', '€890'],
  ['10484', 'Corvo Studio', 'On hold', '€2,305'],
  ['10485', 'Delmar Foods', 'Shipped', '€1,760'],
  ['10486', 'Elm Street Labs', 'Packed', '€640'],
]

function OldApp() {
  return (
    <div className="old" aria-hidden="true">
      <div className="old-title"><span>Order Manager 4.2 - [ORDERS]</span><i>_</i><i>□</i><i>×</i></div>
      <div className="old-menu"><span>File</span><span>Edit</span><span>View</span><span>Records</span><span>Reports</span><span>Help</span></div>
      <div className="old-tools">{['New', 'Save', 'Find', 'Print', 'Refresh'].map((t) => <b key={t}>{t}</b>)}</div>
      <div className="old-body">
        <table>
          <thead><tr>{['ORD_NO', 'CUST_NAME', 'STAT', 'AMT'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={r[0]} className={i === 2 ? 'sel' : ''}>{r.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody>
        </table>
        <div className="old-form">
          <label>Customer<span>Corvo Studio</span></label>
          <label>Reason code<span>17</span></label>
          <label>Operator<span>ADMIN</span></label>
          <div><b>OK</b><b>Cancel</b><b>Apply</b></div>
        </div>
      </div>
      <div className="old-status"><span>Record 3 of 5</span><span>NUM</span><span>Last sync: yesterday</span></div>
    </div>
  )
}

function NewApp() {
  return (
    <div className="new" aria-hidden="true">
      <div className="new-main">
        <div className="new-head"><strong>Orders</strong><span>Today</span></div>
        {rows.map((r) => (
          <div className="new-row" key={r[0]}>
            <span><b>{r[1]}</b><small>#{r[0]}</small></span>
            <em data-s={r[2]}>{r[2]}</em>
            <span className="amt">{r[3]}</span>
          </div>
        ))}
      </div>
      <div className="new-agent">
        <strong>Two orders need you</strong>
        <p>Alder & Finch is late because of a customs form. I’ve filled it in for you to check.</p>
        <p>Corvo Studio is on hold until their new address is confirmed. I’ve drafted the email.</p>
        <div><b>Review form</b><b>Read email</b></div>
      </div>
    </div>
  )
}

export function Rebuild() {
  const box = useRef<HTMLDivElement>(null)
  const range = useRef<HTMLInputElement>(null)
  const seen = useInView(box, { once: true, amount: 0.55 })
  const reduced = useReducedMotion()
  const goal = useMotionValue(88)
  const pos = useSpring(goal, { stiffness: 260, damping: 32 })
  const clip = useMotionTemplate`inset(0 0 0 ${pos}%)`
  const left = useMotionTemplate`${pos}%`
  const touched = useRef(false)

  useEffect(() => {
    if (!seen || touched.current) return
    if (reduced) { goal.set(50); return }
    const run = animate(goal, [88, 22, 50], { duration: 2.6, times: [0, 0.6, 1], ease: 'easeInOut', onUpdate: (n) => { if (range.current) range.current.value = String(n) } })
    const stop = () => { touched.current = true; run.stop() }
    const el = range.current!
    el.addEventListener('pointerdown', stop)
    el.addEventListener('keydown', stop)
    return () => { run.stop(); el.removeEventListener('pointerdown', stop); el.removeEventListener('keydown', stop) }
  }, [seen, reduced, goal])

  return (
    <section className="rebuild cover" data-cover="light">
      <div className="wrap">
        <motion.h2 initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
          Same orders. Different era.
        </motion.h2>
        <p className="lead">Drag to see what a rewrite changes. The data stays. The digging around disappears.</p>
        <motion.div className="compare" ref={box} initial={{ opacity: 0, y: 80, scale: 0.94 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}>
          <OldApp />
          <motion.div className="layer" style={{ clipPath: clip }}><NewApp /></motion.div>
          <motion.div className="handle" style={{ left }}><span /></motion.div>
          <input ref={range} type="range" min="0" max="100" defaultValue="88" step="0.5" aria-label="Compare the old application with the rebuilt one" onChange={(e) => goal.set(Number(e.target.value))} />
        </motion.div>
        <p className="note">Illustrative example with made-up orders.</p>
      </div>
    </section>
  )
}
