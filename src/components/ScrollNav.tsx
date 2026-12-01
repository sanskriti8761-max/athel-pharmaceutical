import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { prefersReducedMotion } from '../lib/motion'

/*
 * SCROLL PROGRESS + SECTION LOOP
 * 1. A thin gradient line across the top that fills as the page is read.
 * 2. On wide screens, a looped rail at the right edge: one node per section
 *    of the current page (any element with data-section="Name"), a marker that
 *    travels with the scroll position, and a return arrow that closes the loop
 *    by taking the visitor back to the start.
 * The progress value is also published as the CSS variable --scroll (0..1)
 * so other pieces, such as the ring around the floating orb, can follow it.
 */
export function ScrollNav() {
  const { pathname } = useLocation()
  const bar = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const [sections, setSections] = useState<{ el: HTMLElement; name: string }[]>([])
  const [active, setActive] = useState(0)

  // find this page's sections (pages load lazily, so look again shortly after navigating)
  useEffect(() => {
    const find = () => setSections([...document.querySelectorAll<HTMLElement>('main [data-section]')].map((el) => ({ el, name: el.dataset.section! })))
    setSections([])
    const ids = [80, 500, 1400].map((ms) => setTimeout(find, ms))
    return () => ids.forEach(clearTimeout)
  }, [pathname])

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      document.documentElement.style.setProperty('--scroll', p.toFixed(4))
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
      if (!sections.length) return
      // the active section is the last one whose top has passed 40% of the viewport
      const line = window.innerHeight * 0.4
      let idx = 0, frac = 0
      sections.forEach((s, i) => { if (s.el.getBoundingClientRect().top <= line) idx = i })
      const r = sections[idx].el.getBoundingClientRect()
      frac = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height)))
      setActive(idx)
      if (marker.current) marker.current.style.top = `${((idx + frac) / sections.length) * 100}%`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [sections])

  const go = (el: HTMLElement | null) => {
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
    if (el) el.scrollIntoView({ behavior, block: 'start' }); else window.scrollTo({ top: 0, behavior })
  }

  return (
    <>
      <div className="progress" aria-hidden="true"><div ref={bar} className="progress-fill" /></div>
      {sections.length >= 3 && (
        <nav className="rail" aria-label="Sections of this page">
          <span className="rail-loop" aria-hidden="true" />
          <span ref={marker} className="rail-marker" aria-hidden="true" />
          <ol>
            {sections.map((s, i) => (
              <li key={s.name} style={{ top: `${((i + 0.5) / sections.length) * 100}%` }}>
                <button className={`rail-node ${i === active ? 'is-on' : ''} ${i < active ? 'is-done' : ''}`} onClick={() => go(s.el)} aria-current={i === active ? 'true' : undefined}>
                  <span className="rail-dot" aria-hidden="true" />
                  <span className="rail-label">{s.name}</span>
                </button>
              </li>
            ))}
          </ol>
          <button className="rail-return" onClick={() => go(null)} aria-label="Back to the start of the page"><RotateCcw size={13} aria-hidden="true" /></button>
        </nav>
      )}
    </>
  )
}
