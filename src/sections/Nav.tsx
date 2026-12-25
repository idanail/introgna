import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { chapters } from './content'

export const Mark = () => (
  <svg viewBox="0 0 16 18" width="16" height="18" aria-hidden="true">
    <path fill="currentColor" d="M0 0h16v5H0zM0 13h16v5H0z" />
    <path className="mark-core" d="M5 6h6v6H5z" />
  </svg>
)

export function Nav({ active }: { active: number }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`nav ${open ? 'open' : ''}`}>
      <div className="nav-row">
        <a className="brand" href="#top" onClick={() => setOpen(false)}><Mark />Introgna</a>
        <nav aria-label="Services" className="nav-links">
          {chapters.map((c, i) => (
            <a key={c.id} href={`#${c.id}`} aria-current={active === i + 2 ? 'true' : undefined}>
              {c.short}
              {active === i + 2 && <motion.i layoutId="here" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
            </a>
          ))}
        </nav>
        <a className="pill small" href="#contact" onClick={() => setOpen(false)}>Talk to us</a>
        <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Menu" className="sheet"
            initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
          >
            <ul>
              {[...chapters.map((c) => [c.id, c.name]), ['process', 'How we work'], ['contact', 'Contact']].map(([id, name], i) => (
                <motion.li key={id} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.035, duration: 0.4 }}>
                  <a href={`#${id}`} onClick={() => setOpen(false)}>{name}</a>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
