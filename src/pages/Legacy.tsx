import { useRef } from 'react'
import { COMPANY, SHOW, has } from '../data/company'
import { useDocumentTitle } from '../lib/motion'
import { useScrollStory } from '../lib/scroll'
import { Eyebrow, Fill, Portrait } from '../components/ui'
import { Split } from '../components/Split'
import { Molecule } from '../components/Molecule'
import { Timeline } from '../components/Timeline'
import { Preparing } from './People'

/* LEGACY — the history of the business and a tribute. A quiet page: motion
   here is slow and sparse on purpose. Only what the family has written appears. */
export default function Legacy() {
  useDocumentTitle('Legacy', `The history of ${COMPANY.name}.`)
  const root = useRef<HTMLDivElement>(null)
  useScrollStory(root)
  const { history, uncle: u } = COMPANY.legacy
  if (!SHOW.legacy) return <Preparing title="Legacy" />
  const showHistory = COMPANY.draft || has(history)
  const showTribute = COMPANY.draft || has(u.name)
  return (
    <div ref={root} className="page legacy">
      <header className="page-head page-head--tall wrap">
        <Eyebrow>Legacy</Eyebrow>
        <h1 className="h-display"><Split text="Where we come from." /></h1>
      </header>

      {showHistory && (
        <section className="wrap history" data-section="History">
          <Eyebrow>Our history</Eyebrow>
          <p className="history-text" data-reveal="slow"><Fill value={history} where="company.ts → legacy.history">The history of the business, in the family's own words.</Fill></p>
        </section>
      )}

      {/* In remembrance — no parallax, no particles, one slow reveal */}
      {showTribute && (
        <section className="tribute" aria-labelledby="tribute-h" data-section="In memory">
          <Molecule state="legacy" className="tribute-mark" />
          <div className="wrap tribute-in">
            <p className="tribute-eyebrow" data-reveal="slow">In loving memory</p>
            <div className="tribute-photo" data-reveal="slow"><Portrait src={u.photo} name={u.name} file="company.ts → legacy.uncle.photo" /></div>
            <h2 id="tribute-h" className="h1 tribute-name" data-reveal="slow"><Fill value={u.name} where="company.ts → legacy.uncle.name">Name</Fill></h2>
            {(has(u.years) || COMPANY.draft) && <p className="tribute-years" data-reveal="slow"><Fill value={u.years} where="company.ts → legacy.uncle.years">Years</Fill></p>}
            {(has(u.tribute) || COMPANY.draft) && <p className="tribute-text" data-reveal="slow"><Fill value={u.tribute} where="company.ts → legacy.uncle.tribute">A few sentences of tribute, in the family's own words.</Fill></p>}
            <span className="tribute-rule" aria-hidden="true" />
          </div>
        </section>
      )}

      <section className="section" data-section="Milestones">
        <div className="wrap">
          <Eyebrow>Milestones</Eyebrow>
          <Split as="h2" className="h2" text="The years that shaped Athel" />
          <Timeline />
        </div>
      </section>
    </div>
  )
}
