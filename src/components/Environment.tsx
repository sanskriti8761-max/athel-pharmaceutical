import { useEffect, useRef } from 'react'
import type { EnvId } from '../data/products'
import { isSmallScreen, prefersReducedMotion } from '../lib/motion'

/*
 * COMPOSITION ENVIRONMENTS
 * A quiet animated backdrop chosen from what a product contains:
 *   calcium      ivory + sage, a slow mineral lattice (bone-inspired)
 *   iron         burgundy, rounded discs drifting in a current (red-cell inspired)
 *   electrolyte  blue-teal waves with rising droplets
 *   vitamin      golden light with soft drifting motes
 * These are artistic moods only. They do not show how a product works.
 * One small canvas, ~30 frames a second, paused when off-screen or the tab
 * is hidden; a single still frame under reduced motion.
 */
type P = { x: number; y: number; r: number; a: number; s: number; ph: number }

export function Environment({ kind }: { kind: EnvId }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')
    if (!ctx) return
    const reduced = prefersReducedMotion()
    const n = isSmallScreen() ? 16 : 34
    let w = 0, h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const size = () => { const r = c.getBoundingClientRect(); w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    size()
    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    const ps: P[] = Array.from({ length: n }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(0.4, 1), a: rnd(0, 6.28), s: rnd(0.4, 1), ph: rnd(0, 6.28) }))

    const draw: Record<EnvId, (t: number) => void> = {
      // a porous lattice: points joined to their near neighbours, breathing slowly
      calcium: (t) => {
        const pts = ps.map((p) => ({ x: (p.x + Math.sin(t * 0.00012 * p.s + p.ph) * 0.02) * w, y: (p.y + Math.cos(t * 0.0001 * p.s + p.ph) * 0.025) * h, r: p.r }))
        ctx.lineWidth = 1.1
        for (let i = 0; i < pts.length; i++)
          for (let j = i + 1; j < pts.length; j++) {
            const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)
            if (d < 170) { ctx.strokeStyle = `rgba(127,159,134,${(1 - d / 170) * 0.34})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke() }
          }
        for (const p of pts) { ctx.fillStyle = 'rgba(250,246,232,0.95)'; ctx.strokeStyle = 'rgba(127,159,134,0.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, 3 + p.r * 4, 0, 6.283); ctx.fill(); ctx.stroke() }
      },
      // biconcave discs: an ellipse with a paler dimple, tumbling along a slow current
      iron: (t) => {
        for (const p of ps) {
          const x = ((p.x + t * 0.000018 * p.s) % 1.1) * w * 1.05 - w * 0.05
          const y = (p.y + Math.sin(t * 0.0003 * p.s + p.ph) * 0.03) * h
          const R = 9 + p.r * 15, tilt = p.a + t * 0.0002 * p.s, squash = 0.45 + 0.4 * Math.abs(Math.sin(t * 0.00025 * p.s + p.ph))
          ctx.save(); ctx.translate(x, y); ctx.rotate(tilt)
          ctx.fillStyle = `rgba(168,50,58,${0.16 + p.r * 0.2})`; ctx.beginPath(); ctx.ellipse(0, 0, R, R * squash, 0, 0, 6.283); ctx.fill()
          ctx.fillStyle = 'rgba(122,28,38,0.16)'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.45, R * squash * 0.45, 0, 0, 6.283); ctx.fill()
          ctx.restore()
        }
      },
      // layered waves, with droplets rising through them and fading at the top
      electrolyte: (t) => {
        for (let k = 0; k < 4; k++) {
          ctx.strokeStyle = `rgba(31,143,176,${0.1 + k * 0.05})`; ctx.lineWidth = 1.4
          ctx.beginPath()
          for (let x = 0; x <= w; x += 14) { const y = h * (0.3 + k * 0.17) + Math.sin(x * 0.008 + t * 0.0005 + k * 1.3) * 18 + Math.sin(x * 0.019 - t * 0.0003 + k) * 8; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }
          ctx.stroke()
        }
        for (const p of ps) {
          const y = (1 - ((p.y + t * 0.00003 * p.s) % 1)) * h, x = (p.x + Math.sin(t * 0.0006 + p.ph) * 0.012) * w
          ctx.strokeStyle = `rgba(1,161,159,${0.5 * (y / h)})`; ctx.fillStyle = `rgba(160,225,235,${0.22 * (y / h)})`; ctx.lineWidth = 1
          ctx.beginPath(); ctx.arc(x, y, 2 + p.r * 5, 0, 6.283); ctx.fill(); ctx.stroke()
        }
      },
      // soft golden motes with a glow, rising and pulsing like light through leaves
      vitamin: (t) => {
        for (const p of ps) {
          const y = (1 - ((p.y + t * 0.000014 * p.s) % 1)) * h, x = (p.x + Math.sin(t * 0.0002 * p.s + p.ph) * 0.03) * w
          const R = 10 + p.r * 34, a = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t * 0.0008 * p.s + p.ph))
          const g = ctx.createRadialGradient(x, y, 0, x, y, R)
          g.addColorStop(0, `rgba(242,193,78,${a + 0.14})`); g.addColorStop(0.4, `rgba(229,163,35,${a})`); g.addColorStop(1, 'rgba(229,163,35,0)')
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.fill()
        }
      },
    }

    let raf = 0, last = 0, visible = true
    const frame = (t: number) => {
      raf = visible && !document.hidden && !reduced ? requestAnimationFrame(frame) : 0
      if (t - last < 32) return
      last = t
      ctx.clearRect(0, 0, w, h)
      draw[kind](t)
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start() })
    io.observe(c)
    const ro = new ResizeObserver(() => { size(); if (reduced) { ctx.clearRect(0, 0, w, h); draw[kind](4000) } })
    ro.observe(c)
    document.addEventListener('visibilitychange', start)
    if (reduced) draw[kind](4000); else start()
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', start) }
  }, [kind])

  return <canvas ref={ref} className={`envfx envfx--${kind}`} aria-hidden="true" />
}
