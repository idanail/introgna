import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { chapters } from './content'
import { Mark } from './Nav'
import { Words } from './Words'

export function Contact({ active }: { active: boolean }) {
  const [topic, setTopic] = useState<string>(chapters[0].id)
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
  }
  return (
    <section id="contact" data-form className={`contact dark ${active ? 'on' : ''}`}>
      <div className="contact-in">
        <div className="contact-text">
          <h2><Words text="What’s holding your business back?" /></h2>
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.div key="done" className="done" role="status" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <p className="lead">The form works, but this is a demo site, so nothing was sent or saved.</p>
                <button className="pill" onClick={() => setSent(false)}>Back to the form</button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.25 }}>
                <fieldset>
                  <legend>I’d like to talk about</legend>
                  {chapters.map((c) => (
                    <label key={c.id} className="chip">
                      <input type="radio" name="topic" value={c.id} checked={topic === c.id} onChange={() => setTopic(c.id)} />
                      <span>{c.short}</span>
                    </label>
                  ))}
                </fieldset>
                <div className="two">
                  <label className="field">Name<input id="name" name="name" autoComplete="name" required /></label>
                  <label className="field">Work email<input id="email" name="email" type="email" autoComplete="email" required /></label>
                </div>
                <label className="field">What should we know?<textarea id="message" name="message" rows={3} /></label>
                <button className="pill" type="submit">Send message</button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
      <footer>
        <a className="brand" href="#top"><Mark />Introgna</a>
        <nav aria-label="Footer">{chapters.map((c) => <a key={c.id} href={`#${c.id}`}>{c.short}</a>)}<a href="#process">How we work</a></nav>
        <small>Concept site. Introgna is not a real company.</small>
      </footer>
    </section>
  )
}
