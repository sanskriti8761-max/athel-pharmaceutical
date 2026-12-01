/*
 * ATHEL PRODUCT DATABASE
 * ------------------------------------------------------------------
 * The product list itself lives in products.generated.ts, which is built
 * from the Athel Master Product List spreadsheet by scripts/build_products.py.
 * The spreadsheet is the source of truth: names, salts, strengths, pack
 * sizes, MRP and storage are copied from it, never invented.
 *
 * This file adds what the spreadsheet does not contain:
 *   - the seven portfolio groups used for navigation (chosen from the compositions)
 *   - the four composition "environments" (calcium, iron, electrolytes, vitamins)
 *   - the helpers every page uses (search text, related products, salt index)
 */
import { RAW_PRODUCTS } from './products.generated'

export type CategoryId = 'gastro' | 'antiinfective' | 'pain' | 'women' | 'haematinic' | 'nutrition' | 'allergy'
export interface Category { id: CategoryId; name: string; color: string; motif: 'flow' | 'grid' | 'ripple' | 'petal' | 'cell' | 'ray' | 'air' }

export const CATEGORIES: Category[] = [
  { id: 'gastro', name: 'Gastro & Liver Care', color: '#4f9a6a', motif: 'flow' },
  { id: 'antiinfective', name: 'Anti-infectives', color: '#2f7f9c', motif: 'grid' },
  { id: 'pain', name: 'Pain & Inflammation', color: '#d9694a', motif: 'ripple' },
  { id: 'women', name: "Women's Health", color: '#c2517a', motif: 'petal' },
  { id: 'haematinic', name: 'Iron & Haematinics', color: '#a8323a', motif: 'cell' },
  { id: 'nutrition', name: 'Vitamins & Nutrition', color: '#dc9a1c', motif: 'ray' },
  { id: 'allergy', name: 'Allergy & Respiratory', color: '#86ad36', motif: 'air' },
]

export interface Ingredient {
  /** name used to link products that share a salt (printed name without IP / BP / USP marks) */
  name: string
  /** exactly as printed on the pack */
  printed: string
  strength?: string
  /** true for nutrition-facts lines (energy, protein, fats): shown on the product page, left out of the Explorer */
  macro?: boolean
}

export interface RawProduct {
  id: string; name: string; slug: string; category: string
  brand?: string; form: string; formGroup: string
  packSize?: string; mrp?: number; mrpPer?: string
  composition: string; ingredients: Ingredient[]
  regClass?: string; regLabel?: string; storage?: string; marketedBy?: string
}

/* ---------- composition environments ---------- */
export type EnvId = 'calcium' | 'iron' | 'electrolyte' | 'vitamin'
export const ENVIRONMENTS: Record<EnvId, { name: string; color: string; note: string }> = {
  calcium: { name: 'Calcium', color: '#7f9f86', note: 'Ivory, sage and a quiet mineral lattice' },
  iron: { name: 'Iron', color: '#a8323a', note: 'Deep reds and slow, rounded particles' },
  electrolyte: { name: 'Electrolytes', color: '#1f8fb0', note: 'Blue-teal currents and rising droplets' },
  vitamin: { name: 'Vitamins', color: '#dc9a1c', note: 'Golden light and drifting motes' },
}
/** Force a theme for one product here if the automatic choice is not what you want: { 'slug': 'vitamin' } */
const ENV_OVERRIDE: Partial<Record<string, EnvId | 'none'>> = {}
const ELECTRO = /^(sodium|potassium|chloride)\b/i
const VITAMIN = /vitamin|cobalamin|folate|folic|pyridox|carotene|lycopene|biotin|nicotinamide|pantothenic/i

function detectEnv(p: RawProduct): EnvId | undefined {
  const forced = ENV_OVERRIDE[p.slug]
  if (forced) return forced === 'none' ? undefined : forced
  const main = p.ingredients.filter((i) => !i.macro).map((i) => i.name)
  if (main.slice(0, 2).some((n) => /^(iron|ferrous)\b/i.test(n))) return 'iron'
  if (/^calcium (citrate|carbonate)/i.test(main[0] ?? '')) return 'calcium'
  if (main.length && main.filter((n) => ELECTRO.test(n)).length >= main.length / 2) return 'electrolyte'
  const vit = main.filter((n) => VITAMIN.test(n)).length
  if (vit >= 2 || (vit > 0 && vit >= main.length / 3)) return 'vitamin'
  return undefined
}

export interface Product extends Omit<RawProduct, 'category' | 'formGroup'> {
  category: CategoryId
  formGroup: 'Tablet' | 'Capsule' | 'Suspension' | 'Powder'
  env?: EnvId
  /** 3D pack render, main view, and second angle — matched by file name, see PACKS */
  image?: string
  image2?: string
}

/*
 * PACK IMAGES
 * The 3D pack renders live in src/assets/packs/ and are matched to products
 * by file name:  <slug>-1.webp (main view)  and  <slug>-2.webp (second angle).
 * To add or replace one, drop a file with that name into the folder.
 */
const PACKS = import.meta.glob('../assets/packs/*.{webp,jpg,jpeg,png}', { eager: true, import: 'default' }) as Record<string, string>
const pack = (slug: string, n: number) => Object.entries(PACKS).find(([k]) => k.split('/').pop()!.replace(/\.\w+$/, '') === `${slug}-${n}`)?.[1]

export const PRODUCTS: Product[] = RAW_PRODUCTS.map((p) => ({
  ...(p as unknown as Product),
  env: detectEnv(p),
  image: pack(p.slug, 1),
  image2: pack(p.slug, 2),
}))

/* ---------- helpers: everything below is derived automatically ---------- */
export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!
export const productBySlug = (slug?: string) => PRODUCTS.find((p) => p.slug === slug)
export const ingredientId = (name: string) => 'ing:' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
/** the salts of a product (nutrition-facts lines left out) */
export const salts = (p: Product) => p.ingredients.filter((i) => !i.macro)
export const formatMrp = (p: Product) => (p.mrp == null ? undefined : `₹${p.mrp.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${p.mrpPer ? ' ' + p.mrpPer.replace(/^Per/, 'per') : ''}`)

export interface IngredientEntry { id: string; name: string; products: Product[] }
/** every distinct salt / ingredient, with the products that contain it */
export const INGREDIENTS: IngredientEntry[] = (() => {
  const map = new Map<string, IngredientEntry>()
  for (const p of PRODUCTS)
    for (const i of salts(p)) {
      const id = ingredientId(i.name)
      if (!map.has(id)) map.set(id, { id, name: i.name, products: [] })
      if (!map.get(id)!.products.includes(p)) map.get(id)!.products.push(p)
    }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
})()

export const FORM_GROUPS = ['Tablet', 'Capsule', 'Suspension', 'Powder'] as const
export const REG_CLASSES = [...new Set(PRODUCTS.map((p) => p.regClass).filter(Boolean))] as string[]

/** products that share at least one salt, then same-group products */
export function relatedProducts(p: Product, max = 4): Product[] {
  const names = new Set(salts(p).map((i) => i.name))
  const shared = PRODUCTS.filter((q) => q.id !== p.id && salts(q).some((i) => names.has(i.name)))
  const sameCat = PRODUCTS.filter((q) => q.id !== p.id && q.category === p.category && !shared.includes(q))
  return [...shared, ...sameCat].slice(0, max)
}

/** one lower-case string per product that search runs against */
export const searchText = (p: Product) =>
  [p.name, p.brand ?? '', p.composition, p.ingredients.map((i) => i.name).join(' '), categoryById(p.category).name, p.form, p.formGroup, p.packSize ?? '', p.regClass ?? '', p.env ? ENVIRONMENTS[p.env].name : ''].join(' ').toLowerCase()
