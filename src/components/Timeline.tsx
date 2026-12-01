import { useState } from 'react'
import { COMPANY } from '../data/company'

/*
 * COMPANY MILESTONES
 * Reads real milestones from company.ts. Until those are confirmed the section
 * stays in a clearly "pending" state. No dates or history are invented.
 */
export function Timeline() {
  const items = COMPANY.milestones
  const [open, setOpen] = useState(0)
  if (items.length === 0)
    return (
      <div className="tl-pending">
        <span className="tl-pending-dot" aria-hidden="true" /><span className="tl-pending-dot" aria-hidden="true" /><span className="tl-pending-dot" aria-hidden="true" />
        <p>Our milestones are being compiled and will be added here.</p>
      </div>
    )
  return (
    <div className="tl">
      <svg className="tl-line" viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true"><line x1="1" y1="0" x2="1" y2="100" data-draw /></svg>
      <ol className="tl-list">
        {items.map((m, i) => (
          <li key={i} className={`tl-item ${open === i ? 'is-open' : ''}`} data-reveal="up">
            <button className="tl-btn" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} data-cursor="OPEN">
              <span className="tl-dot" aria-hidden="true" />
              <span className="tl-year">{m.year}</span>
              <span className="tl-title">{m.title}</span>
            </button>
            <div className="tl-body" hidden={open !== i}><p>{m.text}</p></div>
          </li>
        ))}
      </ol>
    </div>
  )
}
