import { useRef, useState, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { CATEGORIES, FORM_GROUPS, INGREDIENTS, PRODUCTS } from '../data/products'
import { COMPANY, SHOW, has } from '../data/company'
import { useDocumentTitle } from '../lib/motion'
import { useScrollStory } from '../lib/scroll'
import { Btn, ConnectBtn, Eyebrow, Fill, Logo } from '../components/ui'
import { Split } from '../components/Split'
import { Molecule } from '../components/Molecule'
import { Ecosystem } from '../components/Ecosystem'
import { Timeline } from '../components/Timeline'

/* The eight colours taken from the Athel logo, each with the piece of nature it
   borrows from and what it stands for in the brand. Edit the wording freely. */
const PALETTE = [
  { name: 'Athel teal', hex: '#01a19f', from: 'Clear water over stone', tag: 'Clarity you can trust.', story: 'The colour of the wordmark. Like a clean river you can see to the bottom of, it stands for openness in how we trade and the calm that good care brings.' },
  { name: 'Deep teal', hex: '#02716f', from: 'A still, deep pool', tag: 'Depth behind every decision.', story: 'Teal with the light turned down. It carries our text and our links, and stands for the thought and care beneath the surface of each choice we make.' },
  { name: 'Forest', hex: '#0a3d3a', from: 'The shade of an old canopy', tag: 'Rooted, and here to stay.', story: 'The darkest tone, drawn from dense woodland. It gives the brand its weight and stands for steadiness: a business that plans in years, not weeks.' },
  { name: 'Lime', hex: '#a9c532', from: 'The first leaf of the season', tag: 'Fresh thinking, every season.', story: 'The young green at the base of the logo\u2019s sphere. It stands for Innovation, one of our three words: the willingness to begin again and do it better.' },
  { name: 'Green', hex: '#7db93b', from: 'A living stem', tag: 'Growth that holds its ground.', story: 'The node on its stem, the part of the molecule that reaches down. It stands for healthy, patient growth that stays connected to where it started.' },
  { name: 'Amber', hex: '#e5a323', from: 'Honey and morning sun', tag: 'Warmth in every interaction.', story: 'The glow at the heart of the sphere. It stands for Compassion: the warmth we owe to every doctor, partner and patient our work reaches.' },
  { name: 'Orange', hex: '#e8872b', from: 'Marigold in full bloom', tag: 'Energy that keeps its promise.', story: 'The satellites of the molecule and the word \u201cPharmaceutical\u201d. It stands for Dedication: bright, constant effort, day after day.' },
  { name: 'Warm ivory', hex: '#fbf7ee', from: 'Raw cotton at first light', tag: 'Room to breathe.', story: 'The quiet ground everything else rests on. It stands for simplicity and care: space left open so that what matters can be seen clearly.' },
]

export default function About() {
  useDocumentTitle('About', `About ${COMPANY.name}, a pharmaceutical trading company: who we are, what we do and what we stand for.`)
  const root = useRef<HTMLDivElement>(null)
  useScrollStory(root)
  const [sw, setSw] = useState(0)
  const c = PALETTE[sw]
  return (
    <div ref={root} className="page about">
      <header className="page-head page-head--tall wrap">
        <Eyebrow>About Athel</Eyebrow>
        <h1 className="h-display"><Split text="A noble effort, carried out carefully." /></h1>
        <p className="lead" data-reveal="up">{COMPANY.name} is a pharmaceutical trading company. Our tagline is our brief: <em>{COMPANY.tagline}</em>.</p>
      </header>

      <section className="wrap about-split" data-section="What we do">
        <div className="about-art" data-reveal="mask">
          <Molecule state="interactive" className="about-mol" />
        </div>
        <div>
          <Eyebrow>What we do</Eyebrow>
          <Split as="h2" className="h2" text="We trade in medicines and nutrition. We do not make them." />
          <p data-reveal="up">Athel markets a portfolio of {PRODUCTS.length} branded products, made by its manufacturing partners, to healthcare professionals, hospitals, pharmacies and distribution partners. The range spans {CATEGORIES.length} groups and {FORM_GROUPS.length} dosage forms, built from {INGREDIENTS.length} distinct salts and ingredients.</p>
          {SHOW.story && <p data-reveal="up"><Fill value={COMPANY.story} where="company.ts → story">The story of how the business began, in your own words.</Fill></p>}
          <ul className="stats" data-reveal="stagger">
            <li><strong>{PRODUCTS.length}</strong><span>Products in the portfolio</span></li>
            <li><strong>{INGREDIENTS.length}</strong><span>Salts and ingredients</span></li>
            <li><strong>{CATEGORIES.length}</strong><span>Portfolio groups</span></li>
            <li><strong>{FORM_GROUPS.length}</strong><span>Dosage forms</span></li>
          </ul>
          <p className="fine">Figures are counted directly from the product list on this website.</p>
        </div>
      </section>

      <section className="section section--tint" data-section="Values">
        <div className="wrap">
          <Eyebrow>What we stand for</Eyebrow>
          <Split as="h2" className="h1 narrow" text="Three words, printed on our literature." />
          <ul className="values values--big" data-reveal="stagger">
            {COMPANY.values.map((v, i) => <li key={v} className="value"><span className="value-n">0{i + 1}</span><span className="value-t">{v}</span></li>)}
          </ul>
          {SHOW.purpose && (
            <div className="mv" data-reveal="stagger">
              {(has(COMPANY.mission) || COMPANY.draft) && <article><h3 className="h3">Mission</h3><p><Fill value={COMPANY.mission} where="company.ts → mission">Your mission statement.</Fill></p></article>}
              {(has(COMPANY.vision) || COMPANY.draft) && <article><h3 className="h3">Vision</h3><p><Fill value={COMPANY.vision} where="company.ts → vision">Your vision statement.</Fill></p></article>}
            </div>
          )}
        </div>
      </section>

      <section className="section" data-section="Business model">
        <div className="wrap">
          <Eyebrow>Business model</Eyebrow>
          <Split as="h2" className="h2 narrow" text="How a trading company connects the chain." />
          <div data-reveal="up"><Ecosystem /></div>
        </div>
      </section>

      <section className="section section--tint colours" data-section="Colours" style={{ '--sw': c.hex } as CSSProperties}>
        <div className="wrap">
          <div className="colours-head">
            <div>
              <Eyebrow>Brand colours</Eyebrow>
              <Split as="h2" className="h2" text="Eight colours, each borrowed from nature." />
              <p data-reveal="up">Every colour on this website is taken from the Athel logo. Select one to read what it stands for.</p>
            </div>
            <div className="brand-plate" data-reveal="mask"><Logo /></div>
          </div>
          <div className="colours-body">
            <div className="swatches" role="tablist" aria-label="Brand colours">
              {PALETTE.map((p, i) => (
                <button key={p.hex} role="tab" aria-selected={i === sw} aria-controls="colour-story" className={`swatch ${i === sw ? 'is-on' : ''}`} onClick={() => setSw(i)} style={{ '--c': p.hex } as CSSProperties} data-cursor="OPEN">
                  <span className="sw" aria-hidden="true" /><strong>{p.name}</strong><code>{p.hex}</code>
                </button>
              ))}
            </div>
            <article id="colour-story" role="tabpanel" className="colour-story" key={c.hex} aria-live="polite">
              <span className="colour-chip" aria-hidden="true" />
              <p className="colour-from">{c.from}</p>
              <h3 className="colour-tag">{c.tag}</h3>
              <p>{c.story}</p>
              <p className="colour-meta">{c.name} · <code>{c.hex}</code></p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" data-section="Milestones">
        <div className="wrap">
          <Eyebrow>Our journey</Eyebrow>
          <Split as="h2" className="h2" text="Milestones" />
          <Timeline />
        </div>
      </section>

      <section className="section closing" data-section="Connect">
        <div className="wrap closing-in">
          <Split as="h2" className="h1" text="Work with Athel." />
          <div className="hero-cta" data-reveal="up">
            <ConnectBtn>Connect with us <ArrowRight size={16} aria-hidden="true" /></ConnectBtn>
            {SHOW.people && <Btn to="/people" variant="ghost">Meet the people</Btn>}
            <Btn to="/order" variant="ghost">Send a supply enquiry</Btn>
          </div>
        </div>
      </section>
    </div>
  )
}
