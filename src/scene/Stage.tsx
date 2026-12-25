import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

/** Fixed full-screen 3D layer that sits behind the page. */
export function Stage({ onActive }: { onActive: (i: number, settled: boolean) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() ?? false
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let gone = false
    let stop = () => {}
    import('./engine')
      .then((m) => (gone ? undefined : m.createEngine(canvas.current!, backdrop.current!, onActive, reduced)))
      .then((engine) => {
        if (!engine) return
        if (gone) return engine.dispose()
        stop = engine.dispose
        setReady(true)
      })
      .catch((err) => {
        // The page still reads fine without the 3D layer.
        console.error('3D stage unavailable', err)
        document.documentElement.classList.add('no-stage')
      })
    return () => {
      gone = true
      stop()
    }
  }, [onActive, reduced])

  return (
    <div className="stage" aria-hidden="true">
      <div className="backdrop" ref={backdrop} />
      <canvas ref={canvas} className={ready ? 'ready' : ''} />
    </div>
  )
}
