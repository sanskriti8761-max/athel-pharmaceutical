import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

/*
 * SUPPLY-ENQUIRY LIST
 * Remembers which products a stockist or distributor has picked, and how many,
 * while they browse. Kept in the browser tab only (sessionStorage). Nothing is
 * sent anywhere until they submit the form on the Order page.
 */
type Items = Record<string, number> // slug -> quantity
const KEY = 'athel-enquiry'
const load = (): Items => { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}') } catch { return {} } }

interface Api { items: Items; count: number; setQty: (slug: string, qty: number) => void; add: (slug: string) => void; remove: (slug: string) => void; clear: () => void }
const Ctx = createContext<Api>({ items: {}, count: 0, setQty: () => {}, add: () => {}, remove: () => {}, clear: () => {} })
export const useEnquiry = () => useContext(Ctx)

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Items>(load)
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(items)) } catch { /* private mode: keep it in memory only */ } }, [items])
  const setQty = useCallback((slug: string, qty: number) => setItems((s) => {
    const q = Math.max(0, Math.min(99999, Math.floor(qty || 0)))
    const next = { ...s }
    if (q > 0) next[slug] = q; else delete next[slug]
    return next
  }), [])
  const add = useCallback((slug: string) => setItems((s) => (s[slug] ? s : { ...s, [slug]: 1 })), [])
  const remove = useCallback((slug: string) => setItems((s) => { const n = { ...s }; delete n[slug]; return n }), [])
  const clear = useCallback(() => setItems({}), [])
  const api = useMemo(() => ({ items, count: Object.keys(items).length, setQty, add, remove, clear }), [items, setQty, add, remove, clear])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
