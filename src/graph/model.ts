/** The graph payload (GET /graph) as linked node objects, plus the per-area layout anchors. */
import { sameDay } from '../util'

/** A wiki note's Reading-Status or Verified value, as the backend sorts it. */
export type Status = 'done' | 'doing' | 'todo'

export interface GroupApi {
  id: string
  label: string
  slot: string
  count: number
  /** The area is behind a password; its notes are not in this graph (count still says how many). */
  locked?: boolean
}

export interface GraphApi {
  view: 'brain' | 'wiki'
  label: string
  groups: GroupApi[]
  nodes: { id: string; title: string; group: string; mtime: number; read?: Status; verified?: Status }[]
  links: [number, number][]
}

export interface GNode {
  index: number
  id: string
  title: string
  group: string
  slot: string
  mtime: number
  /** Reading-Status / Verified, only on wiki notes that have the key. */
  read?: Status
  verified?: Status
  editedToday: boolean
  /** Calendar days since the last edit (0 = today, 1 = yesterday, ...). */
  age: number
  deg: number
  adj: GNode[]
  r: number
  x: number
  y: number
  vx: number
  vy: number
  fx?: number | null
  fy?: number | null
  a: number
  phase: number
  sx: number
  sy: number
  seat: number
}

export interface GLink {
  source: GNode
  target: GNode
  cross: boolean
}

export interface GraphModel {
  view: string
  changedToday: number
  /** How many notes were edited on each of the last DAY_SPAN days; index = age. */
  byAge: number[]
  groups: (GroupApi & { angle: number })[]
  nodes: GNode[]
  links: GLink[]
  by: Record<string, GNode[]>
}

/** Deterministic pseudo-random numbers, so a view lays out the same way every time. */
export function mulberry32(a: number): () => number {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const ANGLES = [-90, -18, 54, 126, 198]
export const RING_LIMIT = 24
/** The "바뀐 날" view colours the last DAY_SPAN days, one colour per day. */
export const DAY_SPAN = 7

const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
/** Whole calendar days between the edit and now, in local time (not 24-hour blocks). */
export function ageInDays(mtime: number, now: Date): number {
  return Math.max(0, Math.round((midnight(now) - midnight(new Date(mtime * 1000))) / 864e5))
}

export function buildModel(api: GraphApi, now: Date): GraphModel {
  const rnd = mulberry32(20261130)
  const groups = api.groups.map((g, i) => ({ ...g, angle: ANGLES[i % ANGLES.length] as number }))
  const slot = Object.fromEntries(groups.map(g => [g.id, g.slot]))
  const nodes: GNode[] = api.nodes.map((n, index) => ({
    index, id: n.id, title: n.title, group: n.group, slot: slot[n.group] ?? 'concepts', mtime: n.mtime, read: n.read, verified: n.verified,
    editedToday: sameDay(new Date(n.mtime * 1000), now), age: ageInDays(n.mtime, now), deg: 0, adj: [], r: 2, x: 0, y: 0, vx: 0, vy: 0,
    a: 1, phase: rnd() * 6.283, sx: 0, sy: 0, seat: 0
  }))
  const links: GLink[] = []
  for (const [i, j] of api.links) {
    const s = nodes[i]
    const t = nodes[j]
    if (!s || !t || s === t || s.adj.includes(t)) continue
    links.push({ source: s, target: t, cross: s.group !== t.group })
    s.adj.push(t)
    t.adj.push(s)
    s.deg++
    t.deg++
  }
  // A sync can touch hundreds of files at once; ring only the most recently changed of today's notes.
  const today = nodes.filter(n => n.editedToday).sort((a, b) => b.mtime - a.mtime)
  for (const n of today.slice(RING_LIMIT)) n.editedToday = false
  const byAge = Array.from({ length: DAY_SPAN }, (_, d) => nodes.filter(n => n.age === d).length)
  const by: Record<string, GNode[]> = Object.fromEntries(groups.map(g => [g.id, [] as GNode[]]))
  for (const n of nodes) {
    n.r = 2.1 + Math.sqrt(n.deg) * 0.72
    ;(by[n.group] ??= []).push(n)
  }
  return { view: api.view, changedToday: today.length, byAge, groups, nodes, links, by }
}

/** Notes whose title or id contains the query (case-insensitive); null for an empty query. */
export function searchNodes(nodes: GNode[], query: string): Set<GNode> | null {
  const q = query.trim().toLowerCase()
  if (!q) return null
  return new Set(nodes.filter(n => n.title.toLowerCase().includes(q) || n.id.toLowerCase().includes(q)))
}

/** The node a brain-change row names (by title, then by slug tail). */
export function findByTitle(nodes: GNode[], title: string): GNode | undefined {
  const t = title.trim().toLowerCase()
  return nodes.find(n => n.title.toLowerCase() === t) ?? nodes.find(n => n.id.toLowerCase().endsWith(`/${t}`))
}

/** "읽은 상태" picks: read (Reading-Status) or reviewed (Verified), done or in progress. */
export type Mark = null | 'read-done' | 'read-doing' | 'ver-done' | 'ver-doing'
export const MARKS: { id: Exclude<Mark, null>; label: string; key: 'read' | 'verified'; status: Status }[] = [
  { id: 'read-done', label: 'Read', key: 'read', status: 'done' },
  { id: 'read-doing', label: 'Reading', key: 'read', status: 'doing' },
  { id: 'ver-done', label: 'Reviewed', key: 'verified', status: 'done' },
  { id: 'ver-doing', label: 'In review', key: 'verified', status: 'doing' }
]

/** The notes a pick lights up; null when nothing is picked. */
export function markNodes(nodes: GNode[], mark: Mark): Set<GNode> | null {
  const m = MARKS.find(x => x.id === mark)
  return m ? new Set(nodes.filter(n => n[m.key] === m.status)) : null
}
