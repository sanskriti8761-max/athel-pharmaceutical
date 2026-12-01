import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ClipboardList, Share2, ZoomIn } from 'lucide-react'
import { ENVIRONMENTS, INGREDIENTS, categoryById, formatMrp, ingredientId, productBySlug, relatedProducts, salts } from '../data/products'
import { useDocumentTitle } from '../lib/motion'
import { useScrollStory } from '../lib/scroll'
import { TLink } from '../lib/transition'
import { useEnquiry } from '../lib/enquiry'
import { Btn, Eyebrow } from '../components/ui'
import { Split } from '../components/Split'
import { Molecule } from '../components/Molecule'
import { ProductCard } from '../components/ProductCard'
import { Modal } from '../components/Modal'
import { Environment } from '../components/Environment'

/* One template renders every product from the product database. */
export default function ProductDetail() {
  const { slug } = useParams()
  const p = productBySlug(slug)
  const root = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)
  const [view, setView] = useState(0)
  const { items, add } = useEnquiry()
  useEffect(() => setView(0), [slug]) // each product opens on its main view
  useDocumentTitle(p ? p.name : 'Product not found', p ? `${p.name} — ${p.composition}. ${p.form}.` : undefined)
  useScrollStory(root, [slug])

  if (!p)
    return (
      <div className="page wrap empty empty--page">
        <Molecule state="disassemble" className="empty-mol" />
        <Eyebrow>Product not found</Eyebrow>
        <h1 className="h2">We don't have a product at this address.</h1>
        <p>It may have been renamed or removed from the portfolio.</p>
        <div className="hero-cta"><Btn to="/products">Back to the catalogue</Btn><Btn to="/explorer" variant="ghost">Search by composition</Btn></div>
      </div>
    )

  const cat = categoryById(p.category)
  const env = p.env ? ENVIRONMENTS[p.env] : null
  const accent = env?.color ?? cat.color
  const shots = [p.image, p.image2].filter(Boolean) as string[]
  const related = relatedProducts(p)
  const list = salts(p)
  const macros = p.ingredients.filter((i) => i.macro)
  const n = Math.min(list.length, 12)
  const sharedWith = (name: string) => INGREDIENTS.find((i) => i.name === name)?.products.filter((x) => x.id !== p.id) ?? []
  const inEnquiry = !!items[p.slug]
  const mrp = formatMrp(p)
  const facts = [
    ['Brand name on pack', p.brand], ['Dosage form', p.form], ['Pack size', p.packSize], ['MRP (incl. GST)', mrp],
    ['Class', p.regLabel], ['Group', cat.name], ['Storage', p.storage], ['Marketed by', p.marketedBy],
  ].filter(([, v]) => v) as [string, string][]

  return (
    <div ref={root} key={p.id} className={`page pd motif--${cat.motif} ${p.env ? `env env--${p.env}` : ''}`} style={{ '--cat': accent } as CSSProperties}>
      {p.env ? <div className="pd-env" aria-hidden="true"><Environment kind={p.env} /></div> : <div className="pd-ambient" aria-hidden="true" />}
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <TLink to="/products" className="ulink"><ArrowLeft size={15} aria-hidden="true" /> Back to catalogue</TLink>
          <span aria-hidden="true">/</span>
          <TLink to={`/products?cat=${cat.id}`} className="ulink">{cat.name}</TLink>
        </nav>

        <header className="pd-head">
          <div>
            <p className="pd-cat" data-reveal="up"><span className="chip-dot" aria-hidden="true" />{cat.name}{env ? <span className="pd-envtag">{env.name} family</span> : null}</p>
            <h1 className="h-display pd-name"><Split text={p.name} by="letters" /></h1>
            <p className="pd-form" data-reveal="up">{[p.form, p.packSize].filter(Boolean).join(' · ')}</p>
            <p className="lead pd-comp" data-reveal="up">{p.composition}</p>
            <div className="hero-cta" data-reveal="up">
              {inEnquiry ? (
                <Btn to="/order"><Check size={16} aria-hidden="true" /> In your enquiry · review</Btn>
              ) : (
                <Btn onClick={() => add(p.slug)}><ClipboardList size={16} aria-hidden="true" /> Add to supply enquiry</Btn>
              )}
              <Btn to={`/contact?type=portfolio&product=${encodeURIComponent(p.name)}`} variant="ghost">Ask about {p.name} <ArrowRight size={16} aria-hidden="true" /></Btn>
            </div>
          </div>

          <div className="pd-visual">
            {shots.length ? (
              <div data-reveal="mask">
                <button className="pd-pack" onClick={() => setZoom(true)} data-cursor="ZOOM" aria-label={`View ${p.name} pack image larger`}>
                  <img src={shots[view] ?? shots[0]} alt={`${p.name} pack, 3D view ${view + 1}`} />
                  <span className="pd-pack-zoom"><ZoomIn size={14} aria-hidden="true" /> Enlarge</span>
                </button>
                {shots.length > 1 && (
                  <div className="pd-thumbs" role="group" aria-label="Pack views">
                    {shots.map((src, i) => (
                      <button key={src} className={`pd-thumb ${i === view ? 'is-on' : ''}`} onClick={() => setView(i)} aria-pressed={i === view} aria-label={`Show view ${i + 1}`}>
                        <img src={src} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="pd-type" data-reveal="mask" aria-hidden="true"><span>{p.name}</span></div>
            )}
          </div>
        </header>

        <section className="pd-grid" aria-labelledby="comp-h">
          <div className="pd-orbit" data-reveal="up">
            {/* an abstract map of this product's salts — not a molecular structure */}
            <svg viewBox="-170 -170 340 340" role="img" aria-label={`${p.name} lists ${list.length} ${list.length === 1 ? 'salt' : 'salts and ingredients'}`}>
              <circle r="120" className="orbit-ring" />
              {list.slice(0, n).map((_, i) => {
                const a = (i / n) * Math.PI * 2 - Math.PI / 2
                const x = Math.cos(a) * 120, y = Math.sin(a) * 120
                return (
                  <g key={i} className="orbit-item" style={{ '--i': i } as CSSProperties}>
                    <line x1="0" y1="0" x2={x} y2={y} pathLength={1} />
                    <circle cx={x} cy={y} r={n > 8 ? 15 : 20} />
                    <text x={x} y={y + 5} textAnchor="middle">{i + 1}</text>
                  </g>
                )
              })}
              <circle r="46" className="orbit-core" />
              <text className="orbit-core-t" textAnchor="middle" y="6">{p.name.length > 9 ? p.name.slice(0, 8) + '…' : p.name}</text>
            </svg>
            <p className="fine">{env ? `${env.name} theme: ${env.note.toLowerCase()}. ` : ''}An artistic arrangement of the listed salts. Not a molecular structure or a mechanism.</p>
          </div>

          <div>
            <Eyebrow>Composition</Eyebrow>
            <h2 id="comp-h" className="h2">Salts and strengths</h2>
            <ol className="comp-list" data-reveal="stagger">
              {list.map((i, k) => {
                const others = sharedWith(i.name)
                return (
                  <li key={i.printed + k} className="comp-row">
                    <span className="comp-n">{k + 1}</span>
                    <span className="comp-main">
                      <strong>{i.printed}</strong>
                      {others.length > 0 && <span className="comp-also">Also in {others.map((o, j) => <span key={o.id}>{j > 0 && ', '}<TLink className="ulink" to={`/products/${o.slug}`}>{o.name}</TLink></span>)}</span>}
                    </span>
                    <span className="comp-str">{i.strength ?? ''}</span>
                    <TLink className="comp-go" to={`/explorer?focus=${encodeURIComponent(ingredientId(i.name))}`} aria-label={`Explore ${i.name} in the Composition Explorer`} data-cursor="OPEN"><Share2 size={15} aria-hidden="true" /></TLink>
                  </li>
                )
              })}
            </ol>
            {macros.length > 0 && (
              <details className="macros" data-reveal="up">
                <summary>Nutrition facts printed on the pack ({macros.length})</summary>
                <dl>{macros.map((m) => <div key={m.printed}><dt>{m.printed}</dt><dd>{m.strength}</dd></div>)}</dl>
              </details>
            )}
            <dl className="facts" data-reveal="up">
              {facts.map(([k, v]) => <div key={k} className={v.length > 60 ? 'facts-wide' : ''}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <p className="fine">Details are reproduced from Athel's Master Product List and may change; confirm current pack and price with Athel. This page is portfolio information for healthcare professionals and trade partners, not medical advice.</p>
            <p><TLink className="ulink" to={`/explorer?focus=${encodeURIComponent('p:' + p.id)}&mode=mindmap`}><Share2 size={15} aria-hidden="true" /> See this product's connections in the Explorer</TLink></p>
          </div>
        </section>

        {related.length > 0 && (
          <section className="pd-related" aria-labelledby="rel-h">
            <Eyebrow>Related products</Eyebrow>
            <h2 id="rel-h" className="h2">Connected in the portfolio</h2>
            <div className="pgrid" data-reveal="stagger">{related.map((r, i) => <ProductCard key={r.id} product={r} index={i} />)}</div>
          </section>
        )}
      </div>
      {zoom && shots.length > 0 && (
        <Modal title={`${p.name} — pack`} onClose={() => setZoom(false)} wide>
          <div className="lightbox"><div className="lightbox-img"><img src={shots[view] ?? shots[0]} alt={`${p.name} pack, 3D view ${view + 1}`} /></div></div>
        </Modal>
      )}
    </div>
  )
}
