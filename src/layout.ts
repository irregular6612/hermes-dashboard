/** Where each panel sits and how big the areas are. Pure functions; the page stores the result per user. */

export type Col = 'left' | 'deck' | 'right'
export const COLS: Col[] = ['left', 'deck', 'right']

export interface Layout {
  order: Record<Col, string[]>
  /** side column widths in px; null = the stylesheet default */
  wl: number | null
  wr: number | null
  /** height of the deck under the graph in px; null = fit its content */
  deckH: number | null
  /** relative widths of the deck columns, by panel id (missing = 1) */
  deckW: Record<string, number>
}

export const DEFAULT_ORDER: Record<Col, string[]> = {
  left: ['dday', 'timeline', 'week'],
  deck: ['brain', 'papers', 'concepts', 'books', 'chores'],
  right: ['todo', 'mail']
}
export const DEFAULT_LAYOUT: Layout = { order: DEFAULT_ORDER, wl: null, wr: null, deckH: null, deckW: {} }
export const DECK_W: Record<string, number> = { brain: 1.15, papers: 0.9, concepts: 0.9, books: 0.9, chores: 1 }

export const LIMITS = { side: [220, 600] as const, deckH: [120, 640] as const, deckCol: 150 }
export const clamp = (v: number, [lo, hi]: readonly [number, number]): number => Math.min(hi, Math.max(lo, v))

/** The stored order, kept only for panels that exist now; new panels go where they belong by default
 *  (extras, ids starting "x:", go to the right column). */
export function placed(order: Partial<Record<Col, string[]>> | undefined, ids: string[]): Record<Col, string[]> {
  const known = new Set(ids)
  const seen = new Set<string>()
  const out = { left: [], deck: [], right: [] } as Record<Col, string[]>
  for (const c of COLS) {
    for (const id of order?.[c] ?? []) {
      if (known.has(id) && !seen.has(id)) {
        out[c].push(id)
        seen.add(id)
      }
    }
  }
  for (const id of ids) {
    if (seen.has(id)) continue
    const home = COLS.find(c => DEFAULT_ORDER[c].includes(id)) ?? 'right'
    out[home].push(id)
  }
  return out
}

/** Move a panel to a column, before another panel (or to the end when before is null). */
export function move(order: Record<Col, string[]>, id: string, to: Col, before: string | null): Record<Col, string[]> {
  if (before === id) return order
  const out = { left: [...order.left], deck: [...order.deck], right: [...order.right] }
  for (const c of COLS) out[c] = out[c].filter(x => x !== id)
  const at = before ? out[to].indexOf(before) : -1
  if (at < 0) out[to].push(id)
  else out[to].splice(at, 0, id)
  return out
}

/** One step up/down (or left/right in the deck) inside the panel's column, for the keyboard. */
export function nudge(order: Record<Col, string[]>, id: string, by: -1 | 1): Record<Col, string[]> {
  const c = COLS.find(x => order[x].includes(id))
  if (!c) return order
  const list = [...order[c]]
  const i = list.indexOf(id)
  const j = i + by
  if (j < 0 || j >= list.length) return order
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  return { ...order, [c]: list }
}

export const deckWeight = (deckW: Record<string, number>, id: string): number => deckW[id] ?? DECK_W[id] ?? 1

export function deckColumns(ids: string[], deckW: Record<string, number>): string {
  return ids.map(id => `minmax(0, ${deckWeight(deckW, id).toFixed(3)}fr)`).join(' ')
}

/** Drag the border between two neighbouring deck columns by dx px: the two trade width, the rest keep theirs. */
export function resizeDeck(deckW: Record<string, number>, a: string, b: string, aPx: number, bPx: number, dx: number): Record<string, number> {
  const wa = deckWeight(deckW, a)
  const wb = deckWeight(deckW, b)
  const unit = (aPx + bPx) / (wa + wb) // px per fr unit across the pair
  const na = Math.min(aPx + bPx - LIMITS.deckCol, Math.max(LIMITS.deckCol, aPx + dx))
  return { ...deckW, [a]: na / unit, [b]: (aPx + bPx - na) / unit }
}
