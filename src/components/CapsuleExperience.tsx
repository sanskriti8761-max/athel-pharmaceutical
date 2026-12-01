import { Suspense, lazy, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { CATEGORIES, PRODUCTS, categoryById, searchText, type CategoryId } from '../data/products'
import { TLink } from '../lib/transition'
import { CapsuleFallback, ErrorBoundary } from './ui'
import { Modal } from './Modal'
import { Highlight } from './ProductCard'

const Capsule3D = lazy(() => import('./Capsule3D'))

/*
 * THE CAPSULE EXPERIENCE
 * Open the capsule and seven "molecules" float out, one per portfolio group.
 *   hover / keyboard focus  -> the group's name and the products inside it
 *   click / tap / Enter     -> an animated catalogue of that group, each product clickable
 * The molecules are real buttons laid over the 3D scene, so they work the same
 * with a mouse, a finger or a keyboard, and still work when 3D is unavailable
 * (the flat capsule is shown instead and opens the same way).
 */
export function CapsuleExperience() {
  const [open, setOpen] = useState(false)
  const [near, setNear] = useState(false)
  const [cat, setCat] = useState<CategoryId | 'all' | null>(null)
  const box = useRef<HTMLDivElement>(null)

  // the 3D code is downloaded only when the visitor scrolls close to it
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '500px' })
    if (box.current) io.observe(box.current)
    return () => io.disconnect()
  }, [])

  const toggle = () => setOpen((o) => !o)
  return (
    <div ref={box} className={`capx ${open ? 'is-open' : ''}`}>
      <div className="capx-stage">
        <ErrorBoundary fallback={<button className="capx-flatbtn" onClick={toggle} aria-label={open ? 'Close the capsule' : 'Open the capsule'}><CapsuleFallback open={open} /></button>}>
          {near ? (
            <Suspense fallback={<CapsuleFallback open={open} />}><Capsule3D open={open} onToggle={toggle} /></Suspense>
          ) : (
            <CapsuleFallback open={open} />
          )}
        </ErrorBoundary>
        <ul className="capx-mols" aria-label="Portfolio groups" aria-hidden={!open}>
          {CATEGORIES.map((c, i) => {
            const a = (i / CATEGORIES.length) * Math.PI * 2 - Math.PI / 2
            const items = PRODUCTS.filter((p) => p.category === c.id)
            return (
              <li key={c.id} className={`capx-mol ${Math.sin(a) > 0.2 ? 'capx-mol--low' : ''} ${Math.cos(a) > 0.3 ? 'capx-mol--right' : Math.cos(a) < -0.3 ? 'capx-mol--left' : ''}`}
                style={{ '--x': Math.cos(a).toFixed(3), '--y': Math.sin(a).toFixed(3), '--c': c.color, '--i': i } as CSSProperties}>
                <button onClick={() => setCat(c.id)} tabIndex={open ? 0 : -1} data-cursor="OPEN" aria-label={`${c.name}: ${items.length} products. Open catalogue.`}>
                  <span className="capx-dot" aria-hidden="true">{items.length}</span>
                </button>
                <div className="capx-tip" role="tooltip">
                  <strong>{c.name}</strong>
                  <span>{items.map((p) => p.name).join(' · ')}</span>
                  <em>Click to open</em>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="capx-actions">
        <button className="btn btn--ghost" onClick={toggle} aria-pressed={open}><span className="btn-in">{open ? 'Reassemble the capsule' : 'Open the capsule'}</span></button>
        <button className="btn btn--primary" onClick={() => setCat('all')}><span className="btn-in">Browse the catalogue</span></button>
      </div>
      <p className="capx-hint" aria-live="polite">{open ? 'Hover or tap a molecule to see what is inside. Click it to open its products.' : 'Click the capsule, or drag to turn it.'}</p>
      {cat && <CatalogueModal start={cat} onClose={() => setCat(null)} />}
    </div>
  )
}

/** The animated catalogue that opens from a molecule. Every tile leads to its product page. */
function CatalogueModal({ start, onClose }: { start: CategoryId | 'all'; onClose: () => void }) {
  const [cat, setCat] = useState<CategoryId | 'all'>(start)
  const [q, setQ] = useState('')
  const { pathname } = useLocation()
  const first = useRef(pathname)
  useEffect(() => { if (pathname !== first.current) onClose() }, [pathname, onClose]) // close once a product has been opened

  const list = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    return PRODUCTS.filter((p) => (cat === 'all' || p.category === cat) && terms.every((t) => searchText(p).includes(t)))
  }, [cat, q])
  const accent = cat === 'all' ? 'var(--teal)' : categoryById(cat).color

  return (
    <Modal title="Product catalogue" onClose={onClose} wide>
      <div className="capcat" style={{ '--cat': accent } as CSSProperties}>
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search products</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or salt…" autoComplete="off" spellCheck={false} />
          {q && <button className="search-x" onClick={() => setQ('')} aria-label="Clear search"><X size={16} /></button>}
        </label>
        <div className="chips" role="group" aria-label="Portfolio group">
          <button className={`chip ${cat === 'all' ? 'is-on' : ''}`} aria-pressed={cat === 'all'} onClick={() => setCat('all')}>All {PRODUCTS.length}</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={`chip ${cat === c.id ? 'is-on' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)} style={{ '--cat': c.color } as CSSProperties}>
              <span className="chip-dot" aria-hidden="true" />{c.name}
            </button>
          ))}
        </div>
        {list.length === 0 ? (
          <p className="muted capcat-empty">No product matches “{q}”. <button className="ulink" onClick={() => { setQ(''); setCat('all') }}>Show everything</button></p>
        ) : (
          <ul className="capcat-grid" key={cat}>
            {list.map((p, i) => (
              <li key={p.id} style={{ '--i': i, '--cat': categoryById(p.category).color } as CSSProperties}>
                <TLink to={`/products/${p.slug}`} className="capcat-item" data-cursor="VIEW">
                  {p.image && <span className="capcat-img"><img src={p.image} alt="" loading="lazy" /></span>}
                  <span className="capcat-txt">
                    <strong><Highlight text={p.name} q={q} /></strong>
                    <em>{p.form}</em>
                    <span><Highlight text={p.composition} q={q} /></span>
                  </span>
                </TLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
