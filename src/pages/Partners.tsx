import { useMemo, useRef, useState } from 'react'
import { ArrowRight, MapPin } from 'lucide-react'
import { COMPANY, SHOW } from '../data/company'
import { useDocumentTitle } from '../lib/motion'
import { useScrollStory } from '../lib/scroll'
import { Btn, ConnectBtn, Eyebrow } from '../components/ui'
import { Split } from '../components/Split'
import { Molecule } from '../components/Molecule'
import { Preparing } from './People'

/* BUSINESS PARTNERS — lists only the distributors, stockists and partners entered
   in COMPANY.partners. No names, counts or regions are invented. */
export default function Partners() {
  useDocumentTitle('Business Partners', `Distributors, stockists and partners of ${COMPANY.name}.`)
  const root = useRef<HTMLDivElement>(null)
  useScrollStory(root)
  const [type, setType] = useState('')
  const list = COMPANY.partners
  const types = useMemo(() => [...new Set(list.map((p) => p.type).filter(Boolean))], [list])
  const shown = list.filter((p) => !type || p.type === type)
  if (!SHOW.partners) return <Preparing title="Business Partners" />
  return (
    <div ref={root} className="page partners">
      <header className="page-head wrap">
        <Molecule state="product-universe" className="page-head-mol" />
        <Eyebrow>Business partners</Eyebrow>
        <h1 className="h-display"><Split text="The network that carries Athel forward." /></h1>
        <p className="lead" data-reveal="up">The distributors, stockists and partners we work with.</p>
      </header>

      <section className="wrap">
        {list.length === 0 ? (
          <p className="ph-inline"><span className="ph-tag">To add</span> No partners entered yet. Add them in <code>src/data/company.ts → partners</code>.</p>
        ) : (
          <>
            {types.length > 1 && (
              <div className="chips" role="group" aria-label="Filter by type">
                <button className={`chip ${!type ? 'is-on' : ''}`} aria-pressed={!type} onClick={() => setType('')}>All</button>
                {types.map((t) => <button key={t} className={`chip ${type === t ? 'is-on' : ''}`} aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>)}
              </div>
            )}
            <ul className="partner-grid" data-reveal="stagger">
              {shown.map((p) => {
                const inner = (
                  <>
                    {p.logo ? <img className="partner-logo" src={p.logo} alt="" loading="lazy" /> : <span className="partner-mark" aria-hidden="true">{p.name.slice(0, 1)}</span>}
                    <strong>{p.name}</strong>
                    {p.type && <em>{p.type}</em>}
                    {p.location && <span><MapPin size={13} aria-hidden="true" /> {p.location}</span>}
                  </>
                )
                return <li key={p.name}>{p.url ? <a className="partner" href={p.url} target="_blank" rel="noreferrer">{inner}</a> : <div className="partner">{inner}</div>}</li>
              })}
            </ul>
          </>
        )}
      </section>

      <section className="section closing">
        <div className="wrap closing-in">
          <Split as="h2" className="h1" text="Stock or distribute Athel products." />
          <p className="lead" data-reveal="up">Tell us which products you need and where you operate.</p>
          <div className="hero-cta" data-reveal="up">
            <Btn to="/order">Send a supply enquiry <ArrowRight size={16} aria-hidden="true" /></Btn>
            <ConnectBtn variant="ghost" subject="Partnership enquiry">Connect with us</ConnectBtn>
          </div>
        </div>
      </section>
    </div>
  )
}
