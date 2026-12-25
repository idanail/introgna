import { useCallback, useEffect, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { MotionConfig } from 'motion/react'
import { Stage } from './scene/Stage'
import { Nav } from './sections/Nav'
import { Hero, Manifesto } from './sections/Opening'
import { Chapters } from './sections/Chapters'
import { Rebuild } from './sections/Rebuild'
import { Guard } from './sections/Guard'
import { Process } from './sections/Process'
import { Contact } from './sections/Contact'

const TONES = ['light', 'light', 'light', 'dark', 'light', 'ember', 'light', 'dark']

export function App() {
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(0)
  const [covered, setCovered] = useState(false)
  const onActive = useCallback((i: number, settled: boolean) => {
    setActive(i)
    setShown(settled ? i : -1)
  }, [])

  // The page renders after load, so direct links like /#security need a nudge.
  useEffect(() => {
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, lerp: 0.11, anchors: true })
    return () => lenis.destroy()
  }, [])

  // The navigation bar takes the tone of whatever is underneath it.
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const cover = [...document.querySelectorAll<HTMLElement>('[data-cover]')].find((el) => {
        const r = el.getBoundingClientRect()
        return r.top <= 30 && r.bottom > 30
      })
      setCovered(!!cover)
      document.documentElement.dataset.tone = cover?.dataset.cover ?? TONES[active]
    }
    const queue = () => { raf ||= requestAnimationFrame(read) }
    read()
    addEventListener('scroll', queue, { passive: true })
    return () => {
      removeEventListener('scroll', queue)
      cancelAnimationFrame(raf)
    }
  }, [active])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>
      <Stage onActive={onActive} />
      <Nav active={covered ? -1 : active} />
      <main id="main">
        <Hero />
        <Manifesto />
        <Chapters active={shown} />
        <Rebuild />
        <Guard />
        <Process />
        <Contact active={shown === 7} />
      </main>
    </MotionConfig>
  )
}
