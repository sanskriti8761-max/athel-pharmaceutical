/*
 * ATHEL COMPANY INFORMATION — the one file to edit for all company text.
 * ------------------------------------------------------------------
 * RULE: nothing is invented. If a value is left empty (''), the site simply
 * does not show it. A whole section with nothing in it disappears, and its
 * link leaves the menu, until you fill it in.
 *
 * While you are still filling things in, set  draft: true  below. The site
 * then shows a yellow "To add" label wherever something is missing, and
 * keeps every page in the menu, so you can see what is left to do.
 * Set it back to  false  before you publish.
 */
export interface Person {
  name: string
  role: string
  bio: string
  /** file in public/people/, for example './people/father.jpg' */
  photo: string
  /** true for the one or two people shown large at the top */
  lead?: boolean
}
export interface Partner {
  name: string
  /** for example 'Distributor', 'Stockist', 'Manufacturing partner' */
  type: string
  location: string
  /** optional file in public/partners/, for example './partners/abc.png' */
  logo?: string
  url?: string
}

export const COMPANY = {
  draft: false,

  name: 'Athel Pharmaceutical',
  tagline: 'A Noble Effort Towards Good Health', // from the Athel visual aid
  values: ['Dedication', 'Innovation', 'Compassion'], // from the Athel visual aid
  closingLine: 'Thank you, Doctor', // from the Athel visual aid
  business: 'Pharmaceutical trading company',

  /* ---- contact ---- */
  address: 'Opp. Railway Station, Divya Complex, Kashipur-244713 (Uttarakhand)', // "Marketed by" address printed on the packs
  offices: [{ label: 'Regional office', address: '4 New Katra, Lala Lajpat Rai Road, Prayagraj, Uttar Pradesh' }], // confirm before publishing
  phone: '', // e.g. '+91 98765 43210'
  email: '', // e.g. 'info@yourdomain.com'  <- turns on every "Connect with us" button and both forms
  whatsapp: '', // digits only with country code, e.g. '919876543210'
  socials: [] as { label: string; url: string }[],

  /* ---- about ---- */
  story: '', // how the business began, in your words
  mission: '',
  vision: '',

  /* ---- meet the people: add one block per person ----
     { name: 'Full name', role: 'Proprietor', bio: 'A few sentences.', photo: './people/father.jpg', lead: true }, */
  people: [] as Person[],

  /* ---- legacy ---- */
  legacy: {
    history: '', // the story of the business over the years, in your words
    uncle: { name: '', years: '', tribute: '', photo: '' },
  },

  /* ---- business partners: add one block per partner ----
     { name: 'ABC Medical Agencies', type: 'Stockist', location: 'Prayagraj' }, */
  partners: [] as Partner[],

  /* ---- milestones: pending. Add { year, title, text } blocks when the dates are confirmed ---- */
  milestones: [] as { year: string; title: string; text: string }[],
}

const filled = (v?: string) => !!v && v.trim().length > 0
/** which optional sections have real content (or are being previewed in draft mode) */
export const SHOW = {
  people: COMPANY.draft || COMPANY.people.length > 0,
  legacy: COMPANY.draft || filled(COMPANY.legacy.history) || filled(COMPANY.legacy.uncle.name),
  partners: COMPANY.draft || COMPANY.partners.length > 0,
  story: COMPANY.draft || filled(COMPANY.story),
  purpose: COMPANY.draft || filled(COMPANY.mission) || filled(COMPANY.vision),
}
export const has = filled

/* Form delivery. Set these in a .env file — see README "Forms". */
export const FORM_ENDPOINT: string = import.meta.env.VITE_FORM_ENDPOINT ?? ''
export const ORDER_ENDPOINT: string = import.meta.env.VITE_ORDER_ENDPOINT ?? import.meta.env.VITE_FORM_ENDPOINT ?? ''

/** the address every "Connect with us" button opens, once an email is set */
export const mailto = (subject = 'Enquiry for Athel Pharmaceutical', body = '') =>
  COMPANY.email ? `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}${body ? '&body=' + encodeURIComponent(body) : ''}` : ''

export const DISCLAIMER =
  'This website is a company and product-portfolio reference for healthcare professionals and trade partners. Product names, compositions, pack sizes and prices are reproduced from company records and may change. Nothing here is medical advice, a recommendation or a dosage instruction. Medicines should be used only on the advice of a registered medical practitioner.'
