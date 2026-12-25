import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { Words } from './Words'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const [on, setOn] = useState(false)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 160])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9])
  const opacity = useTransform(scrollYProgress, [0, 0.55], [1, 0])
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 60)
    return () => clearTimeout(t)
  }, [])

  return (
    <section id="top" className="hero" data-form ref={ref}>
      <motion.div className={`hero-text ${on ? 'on' : ''}`} style={{ y, scale, opacity }}>
        <h1><Words text="Your business, made AI-native." /></h1>
        <p className="lead rise">Introgna helps established companies adopt AI, stay secure, and rebuild the software they depend on.</p>
        <p className="actions rise">
          <a className="pill" href="#contact">Start a conversation</a>
          <a className="more" href="#ai">See what we do</a>
        </p>
      </motion.div>
    </section>
  )
}

const story =
  'Most companies were built before AI. So were their software, their processes and their defences. We take them apart with care, keep what works, and put them back together for a world where agents do the work.'

function Lit({ word, at, p }: { word: string; at: [number, number]; p: MotionValue<number> }) {
  const opacity = useTransform(p, at, [0.14, 1])
  return <motion.span style={{ opacity }}>{word} </motion.span>
}

export function Manifesto() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.45', 'end end'] })
  const words = story.split(' ')
  return (
    <section className="manifesto" data-form ref={ref}>
      <div className="pin">
        <p>
          {words.map((w, i) => {
            const a = (i / words.length) * 0.82
            return <Lit key={i} word={w} at={[a, a + 0.08]} p={scrollYProgress} />
          })}
        </p>
      </div>
    </section>
  )
}
