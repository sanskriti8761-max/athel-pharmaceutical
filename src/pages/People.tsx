import { useRef } from 'react'
import { COMPANY, SHOW } from '../data/company'
import { useDocumentTitle } from '../lib/motion'
import { useScrollStory } from '../lib/scroll'
import { Btn, ConnectBtn, Eyebrow, Portrait } from '../components/ui'
import { Split } from '../components/Split'
import { Molecule } from '../components/Molecule'

/* MEET THE PEOPLE — built entirely from COMPANY.people. Nothing here is invented:
   with no profiles the page says so plainly (and its menu link stays hidden). */
export default function People() {
  useDocumentTitle('Meet the People', `The people behind ${COMPANY.name}.`)
  const root = useRef<HTMLDivElement>(null)
  useScrollStory(root)
  const sample = [{ name: '', role: '', bio: '', photo: '', lead: true }, { name: '', role: '', bio: '', photo: '' }, { name: '', role: '', bio: '', photo: '' }]
  const people = COMPANY.people.length ? COMPANY.people : COMPANY.draft ? sample : []
  const leads = people.filter((p) => p.lead)
  const team = people.filter((p) => !p.lead)

  if (!SHOW.people) return <Preparing title="Meet the People" />
  return (
    <div ref={root} className="page people">
      <header className="page-head page-head--tall wrap">
        <Eyebrow>Meet the people</Eyebrow>
        <h1 className="h-display"><Split text="The people behind Athel." /></h1>
      </header>

      {leads.map((m, i) => (
        <section key={m.name || i} className={`wrap leader ${i % 2 ? 'leader--rev' : ''} ${m.photo || COMPANY.draft ? '' : 'leader--nophoto'}`} data-section={m.name || `Profile ${i + 1}`}>
          {(m.photo || COMPANY.draft) && <div data-reveal="mask"><Portrait src={m.photo} name={m.name} file="company.ts → people → photo" /></div>}
          <div className="leader-body">
            <h2 className="h1">{m.name || <Draft>Name</Draft>}</h2>
            <p className="leader-role">{m.role || <Draft>Role</Draft>}</p>
            <p className="lead" data-reveal="up">{m.bio || <Draft>A few sentences about this person.</Draft>}</p>
          </div>
        </section>
      ))}

      {team.length > 0 && (
        <section className="section section--tint" data-section="Team">
          <div className="wrap">
            <Eyebrow>The team</Eyebrow>
            <ul className="team" data-reveal="stagger">
              {team.map((m, i) => (
                <li key={m.name || i} className="team-card">
                  <Portrait src={m.photo} name={m.name} file="company.ts → people → photo" />
                  <h3 className="h3">{m.name || <Draft>Name</Draft>}</h3>
                  <p className="leader-role">{m.role || <Draft>Role</Draft>}</p>
                  {(m.bio || COMPANY.draft) && <p>{m.bio || <Draft>Short bio.</Draft>}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section closing">
        <div className="wrap closing-in">
          <Molecule state="contact" className="closing-mol" />
          <Split as="h2" className="h1" text="We would be glad to hear from you." />
          <div className="hero-cta" data-reveal="up"><ConnectBtn>Connect with us</ConnectBtn>{SHOW.legacy && <Btn to="/legacy" variant="ghost">Our legacy</Btn>}</div>
        </div>
      </section>
    </div>
  )
}

const Draft = ({ children }: { children: string }) => (COMPANY.draft ? <span className="ph"><span className="ph-tag">To add</span>{children}</span> : null)

/** shown if someone opens a page that has no content yet */
export function Preparing({ title }: { title: string }) {
  return (
    <div className="page wrap empty empty--page">
      <Molecule state="idle" className="empty-mol" />
      <Eyebrow>{title}</Eyebrow>
      <h1 className="h2">This page is being prepared.</h1>
      <div className="hero-cta"><Btn to="/">Back to home</Btn><Btn to="/products" variant="ghost">Browse products</Btn></div>
    </div>
  )
}
