import { useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Copy, Minus, Plus, Search, Send, Trash2, X } from 'lucide-react'
import { CATEGORIES, PRODUCTS, categoryById, formatMrp, searchText, type CategoryId } from '../data/products'
import { COMPANY, ORDER_ENDPOINT, mailto } from '../data/company'
import { useDocumentTitle } from '../lib/motion'
import { useScrollStory } from '../lib/scroll'
import { useEnquiry } from '../lib/enquiry'
import { TLink } from '../lib/transition'
import { Btn, Eyebrow } from '../components/ui'
import { Split } from '../components/Split'
import { Molecule } from '../components/Molecule'

/*
 * ORDER PRODUCTS — a supply ENQUIRY, not a shop.
 * A stockist or distributor picks products, enters quantities and business
 * details, and sends the list to Athel. Nothing is charged, reserved or
 * confirmed here, and the page never claims that it is.
 *
 * READY FOR A BACKEND: submit() builds one JSON object (see buildPayload).
 * Point VITE_ORDER_ENDPOINT at any service or API that accepts a JSON POST and
 * it will receive exactly that object. Until then the page falls back to the
 * visitor's own email app, or to copying the enquiry as text.
 */
const TYPES = ['Stockist', 'Distributor', 'Retail pharmacy', 'Hospital / institution', 'Other']
type Biz = { business: string; contact: string; type: string; phone: string; email: string; city: string; state: string; gstin: string; licence: string; notes: string }
type Status = { kind: 'idle' | 'sending' | 'sent' | 'opened' | 'copied' | 'error'; text?: string }
const EMPTY: Biz = { business: '', contact: '', type: TYPES[0], phone: '', email: '', city: '', state: '', gstin: '', licence: '', notes: '' }

const validate = (b: Biz, lines: number) => {
  const e: Partial<Record<keyof Biz | 'items', string>> = {}
  if (!lines) e.items = 'Add at least one product with a quantity.'
  if (b.business.trim().length < 2) e.business = 'Please enter the business name.'
  if (b.contact.trim().length < 2) e.contact = 'Please enter a contact person.'
  if (!/^[+()\d\s-]{7,18}$/.test(b.phone.trim())) e.phone = 'Please enter a phone number (digits, optional +).'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email.trim())) e.email = 'Please enter a valid email address.'
  if (b.city.trim().length < 2) e.city = 'Please enter your city.'
  if (b.gstin.trim() && !/^[0-9A-Za-z]{15}$/.test(b.gstin.trim())) e.gstin = 'A GSTIN has 15 letters and digits.'
  return e
}

export default function Order() {
  useDocumentTitle('Order Products', `Send a supply enquiry to ${COMPANY.name}: choose products, quantities and business details.`)
  const root = useRef<HTMLDivElement>(null)
  useScrollStory(root)
  const { items, setQty, remove, clear } = useEnquiry()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<CategoryId | ''>('')
  const [b, setB] = useState<Biz>(EMPTY)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const list = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    return PRODUCTS.filter((p) => (!cat || p.category === cat) && terms.every((t) => searchText(p).includes(t)))
  }, [q, cat])
  const lines = PRODUCTS.filter((p) => items[p.slug] > 0).map((p) => ({ p, qty: items[p.slug] }))
  const errors = useMemo(() => validate(b, lines.length), [b, lines.length])
  const err = (k: keyof Biz) => (touched[k] ? errors[k] : undefined)
  const up = (k: keyof Biz) => (e: { target: { value: string } }) => setB((s) => ({ ...s, [k]: e.target.value }))
  const blur = (k: keyof Biz) => () => setTouched((t) => ({ ...t, [k]: true }))
  const mode: 'service' | 'mailto' | 'none' = ORDER_ENDPOINT ? 'service' : COMPANY.email ? 'mailto' : 'none'

  /** the object a future backend receives */
  const buildPayload = () => ({
    type: 'supply-enquiry' as const,
    submittedAt: new Date().toISOString(),
    business: { name: b.business.trim(), contactPerson: b.contact.trim(), businessType: b.type, phone: b.phone.trim(), email: b.email.trim(), city: b.city.trim(), state: b.state.trim(), gstin: b.gstin.trim(), drugLicenceNo: b.licence.trim(), notes: b.notes.trim() },
    items: lines.map(({ p, qty }) => ({ slug: p.slug, product: p.name, brand: p.brand ?? '', form: p.form, packSize: p.packSize ?? '', quantity: qty })),
  })
  const asText = () => {
    const d = buildPayload(), x = d.business
    const L = ['SUPPLY ENQUIRY', '', ...d.items.map((i, n) => `${n + 1}. ${i.product} (${i.form}${i.packSize ? ', ' + i.packSize : ''}) — quantity: ${i.quantity}`), '']
    L.push(`Business: ${x.name}`, `Contact person: ${x.contactPerson}`, `Business type: ${x.businessType}`, `Phone: ${x.phone}`, `Email: ${x.email}`, `City: ${x.city}${x.state ? ', ' + x.state : ''}`)
    if (x.gstin) L.push(`GSTIN: ${x.gstin}`)
    if (x.drugLicenceNo) L.push(`Drug licence no.: ${x.drugLicenceNo}`)
    if (x.notes) L.push('', `Notes: ${x.notes}`)
    return L.join('\n')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched({ business: true, contact: true, phone: true, email: true, city: true, gstin: true, items: true })
    if (Object.keys(errors).length) {
      root.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return setStatus({ kind: 'error', text: errors.items ?? 'Please correct the highlighted fields.' })
    }
    if (mode === 'service') {
      setStatus({ kind: 'sending' })
      try {
        const res = await fetch(ORDER_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(buildPayload()) })
        if (!res.ok) throw new Error(String(res.status))
        setStatus({ kind: 'sent', text: 'Your enquiry has been sent to Athel. This is not an order confirmation: Athel will contact you to confirm availability, pricing and supply.' })
      } catch {
        setStatus({ kind: 'error', text: 'The enquiry could not be sent just now. Your list is still here. Please try again, or contact Athel directly.' })
      }
    } else if (mode === 'mailto') {
      window.location.href = mailto(`Supply enquiry — ${b.business.trim()}`, asText())
      setStatus({ kind: 'opened', text: 'Your email app should now be open with the enquiry filled in. Press Send there to deliver it. Nothing has been sent from this page.' })
    } else {
      try { await navigator.clipboard.writeText(asText()); setStatus({ kind: 'copied', text: 'Enquiry copied as text. Online submission is not switched on yet, so please paste it into an email or message to Athel.' }) }
      catch { setStatus({ kind: 'error', text: 'Online submission is not switched on yet and the enquiry could not be copied automatically.' }) }
    }
  }

  const field = (k: keyof Biz, label: string, o: { type?: string; required?: boolean; auto?: string } = {}) => (
    <label className={`field ${err(k) ? 'has-error' : ''}`}>
      <span className="field-label">{label}{o.required ? <em aria-hidden="true"> *</em> : <small> optional</small>}</span>
      <input type={o.type ?? 'text'} value={b[k]} onChange={up(k)} onBlur={blur(k)} required={o.required} autoComplete={o.auto} aria-invalid={!!err(k)} aria-describedby={err(k) ? `o-${k}-err` : undefined} />
      {err(k) && <span id={`o-${k}-err`} className="field-err"><AlertCircle size={13} aria-hidden="true" /> {err(k)}</span>}
    </label>
  )

  return (
    <div ref={root} className="page order">
      <header className="page-head wrap">
        <Molecule state="contact" className="page-head-mol" />
        <Eyebrow>Order products</Eyebrow>
        <h1 className="h-display"><Split text="Send a supply enquiry." /></h1>
        <p className="lead" data-reveal="up">For stockists, distributors, pharmacies and institutions. Choose products and quantities, add your business details, and send the list to Athel.</p>
        <p className="order-note" data-reveal="up"><AlertCircle size={15} aria-hidden="true" /> This is an enquiry, not an online order. No payment is taken and nothing is confirmed until Athel replies.</p>
      </header>

      <form className="wrap order-grid" onSubmit={submit} noValidate aria-label="Supply enquiry">
        <section className="order-pick" aria-labelledby="pick-h">
          <h2 id="pick-h" className="order-h"><span>1</span> Select products and quantities</h2>
          <label className="search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search products</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or salt…" autoComplete="off" spellCheck={false} />
            {q && <button type="button" className="search-x" onClick={() => setQ('')} aria-label="Clear search"><X size={16} /></button>}
          </label>
          <div className="chips" role="group" aria-label="Filter by group">
            <button type="button" className={`chip chip--sm ${!cat ? 'is-on' : ''}`} aria-pressed={!cat} onClick={() => setCat('')}>All</button>
            {CATEGORIES.map((c) => <button type="button" key={c.id} className={`chip chip--sm ${cat === c.id ? 'is-on' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)} style={{ '--cat': c.color } as CSSProperties}><span className="chip-dot" aria-hidden="true" />{c.name}</button>)}
          </div>
          {list.length === 0 && <p className="muted">No product matches “{q}”. <button type="button" className="ulink" onClick={() => { setQ(''); setCat('') }}>Show all</button></p>}
          <ul className="order-list">
            {list.map((p) => {
              const qty = items[p.slug] ?? 0
              return (
                <li key={p.id} className={`order-row ${qty ? 'is-in' : ''}`} style={{ '--cat': categoryById(p.category).color } as CSSProperties}>
                  {p.image && <img src={p.image} alt="" loading="lazy" />}
                  <span className="order-row-txt">
                    <TLink to={`/products/${p.slug}`} className="order-row-name">{p.name}</TLink>
                    <span>{p.composition}</span>
                    <em>{[p.form, p.packSize, formatMrp(p) && `MRP ${formatMrp(p)}`].filter(Boolean).join(' · ')}</em>
                  </span>
                  <span className="stepper">
                    <button type="button" onClick={() => setQty(p.slug, qty - 1)} disabled={!qty} aria-label={`Decrease quantity of ${p.name}`}><Minus size={15} /></button>
                    <input type="number" inputMode="numeric" min={0} max={99999} value={qty || ''} placeholder="0" onChange={(e) => setQty(p.slug, Number(e.target.value))} aria-label={`Quantity of ${p.name}, in packs`} />
                    <button type="button" onClick={() => setQty(p.slug, qty + 1)} aria-label={`Increase quantity of ${p.name}`}><Plus size={15} /></button>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="fine">Quantity means number of packs of the pack size shown. MRP is shown for reference only; trade terms are confirmed by Athel.</p>
        </section>

        <aside className="order-side">
          <section className="order-card" aria-labelledby="sum-h">
            <h2 id="sum-h" className="order-h"><span>2</span> Your enquiry <em>{lines.length} {lines.length === 1 ? 'product' : 'products'}</em></h2>
            {lines.length === 0 ? (
              <p className={`muted ${touched.items && errors.items ? 'order-missing' : ''}`}>Nothing selected yet. Use the + buttons to add products.</p>
            ) : (
              <>
                <ul className="order-sum">
                  {lines.map(({ p, qty }) => (
                    <li key={p.id}><span><strong>{p.name}</strong><em>{p.packSize}</em></span><b>× {qty}</b><button type="button" onClick={() => remove(p.slug)} aria-label={`Remove ${p.name}`}><Trash2 size={14} /></button></li>
                  ))}
                </ul>
                <button type="button" className="ulink" onClick={clear}>Clear the list</button>
              </>
            )}
          </section>

          <section className="order-card" aria-labelledby="biz-h">
            <h2 id="biz-h" className="order-h"><span>3</span> Business details</h2>
            {field('business', 'Business name', { required: true, auto: 'organization' })}
            {field('contact', 'Contact person', { required: true, auto: 'name' })}
            <label className="field">
              <span className="field-label">Business type</span>
              <select value={b.type} onChange={up('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </label>
            <div className="form-row">{field('phone', 'Phone', { type: 'tel', required: true, auto: 'tel' })}{field('email', 'Email', { type: 'email', required: true, auto: 'email' })}</div>
            <div className="form-row">{field('city', 'City', { required: true, auto: 'address-level2' })}{field('state', 'State', { auto: 'address-level1' })}</div>
            <div className="form-row">{field('gstin', 'GSTIN')}{field('licence', 'Drug licence no.')}</div>
            <label className="field">
              <span className="field-label">Notes<small> optional</small></span>
              <textarea rows={3} value={b.notes} onChange={up('notes')} />
            </label>
          </section>

          <section className="order-card order-send">
            <h2 className="order-h"><span>4</span> Send</h2>
            <p className="form-how">
              {mode === 'service' && 'Your enquiry is sent directly to Athel.'}
              {mode === 'mailto' && 'The button opens your own email app with the enquiry filled in. You then press Send there.'}
              {mode === 'none' && 'Online submission is not switched on yet. For now the button copies your enquiry as text so you can send it to Athel yourself.'}
            </p>
            <Btn type="submit" disabled={status.kind === 'sending'}>
              {mode === 'none' ? <><Copy size={16} aria-hidden="true" /> Copy my enquiry</> : <><Send size={16} aria-hidden="true" /> {status.kind === 'sending' ? 'Sending…' : mode === 'mailto' ? 'Open in my email app' : 'Send enquiry'}</>}
            </Btn>
            <p className={`form-status form-status--${status.kind}`} role="status" aria-live="polite">
              {status.text && <>{status.kind === 'error' ? <AlertCircle size={16} aria-hidden="true" /> : <CheckCircle2 size={16} aria-hidden="true" />} {status.text}</>}
            </p>
          </section>
        </aside>
      </form>
    </div>
  )
}
