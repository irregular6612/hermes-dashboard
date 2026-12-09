/** The knowledge graph: canvas paint + pointer, with the HUD (title, view switch, search, focus dock, legend)
 *  as DOM overlays. Ported from the approved mock; the force solver is d3-force (layout.ts). */
import { useEffect, useMemo, useRef, useState } from 'react'

import { type Layout, makeLayout } from './layout'
import { S } from '../i18n'
import { DAY_SPAN, findByTitle, type GNode, type GraphModel, type Mark, MARKS, markNodes, searchNodes } from './model'

export type CenterView = 'brain' | 'wiki' | 'board' | 'media'

const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

interface Props {
  model: GraphModel | null
  loading?: boolean
  error?: string
  view: CenterView
  onView: (v: CenterView) => void
  off: string[]
  onToggleGroup: (id: string) => void
  external: string | null
  onOpen: (node: GNode) => void
  theme: string
  /** "읽은 상태" pick, kept by the page so the deck's labels can set it too. */
  mark?: Mark
  onMark?: (m: Mark) => void
  /** Shown above the dock's right end (the brain's 사람 lock). */
  lock?: React.ReactNode
}

export function ViewSeg({ view, onView }: { view: CenterView; onView: (v: CenterView) => void }) {
  return (
    <div aria-label={S.centerView} className="hd-seg hd-viewseg" role="group">
      {([['brain', 'brain'], ['wiki', S.viewWiki], ['board', S.viewBoard], ['media', S.viewMedia]] as const).map(([id, label]) => (
        <button aria-pressed={view === id} key={id} onClick={() => onView(id)} type="button">{label}</button>
      ))}
    </div>
  )
}

type Rgb = [number, number, number]
/** "바뀐 날" view: off, every recent day in its colour, or one day only. */
export type DayPick = null | 'all' | number

export const dayLabel = (d: number): string => (d === 0 ? S.today : d === 1 ? S.yesterday : S.daysAgo(d))

export const ZOOM_MIN = 0.6
export const ZOOM_MAX = 8
export interface Zoom { z: number; px: number; py: number }
/** Zoom by `factor` around the screen point (x, y) so the spot under the cursor stays put.
 *  (cx, cy) is where the layout's middle sits on screen before panning. */
export function zoomAt(v: Zoom, x: number, y: number, cx: number, cy: number, factor: number): Zoom {
  const z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v.z * factor))
  const k = z / v.z
  return { z, px: x - cx - (x - cx - v.px) * k, py: y - cy - (y - cy - v.py) * k }
}

/** Search hits in areas that are switched on, most-linked first. */
export function hitList(matches: Set<GNode> | null, off: string[]): GNode[] {
  if (!matches) return []
  return [...matches].filter(n => !off.includes(n.group)).sort((a, b) => b.deg - a.deg || a.title.localeCompare(b.title))
}
const HIT_SHOW = 50

export function GraphView({ model, loading, error, view, onView, off, onToggleGroup, external, onOpen, theme, mark = null, onMark, lock }: Props) {
  const root = useRef<HTMLElement | null>(null)
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const dock = useRef<HTMLDivElement | null>(null)
  const search = useRef<HTMLInputElement | null>(null)
  const [query, setQuery] = useState('')
  const [focusNode, setFocusNode] = useState<GNode | null>(null)
  const [pinned, setPinned] = useState<GNode | null>(null)
  const [days, setDays] = useState<DayPick>(null)
  const [zoom, setZoom] = useState(1)
  const layout = useMemo<Layout | null>(() => (model && model.nodes.length ? makeLayout(model) : null), [model])
  const matches = useMemo(() => (model ? searchNodes(model.nodes, query) : null), [model, query])
  // only views whose notes have a reading/review state (the wiki) take a pick
  const markCounts = useMemo(() => MARKS.map(m => (model?.nodes ?? []).filter(n => n[m.key] === m.status).length), [model])
  const hasMarks = (model?.nodes ?? []).some(n => n.read || n.verified)
  const marked = useMemo(() => (model && hasMarks ? markNodes(model.nodes, mark) : null), [model, hasMarks, mark])
  // what lights up: search hits, the picked state, or both at once (search inside the pick)
  const lit = useMemo(() => (matches && marked ? new Set([...matches].filter(n => marked.has(n))) : matches ?? marked), [matches, marked])
  const hits = useMemo(() => hitList(matches ? lit : null, off), [matches, lit, off])
  const ext = useMemo(() => (model && external ? findByTitle(model.nodes, external) ?? null : null), [model, external])
  const live = useRef({ hover: null as GNode | null, pinned: null as GNode | null, external: null as GNode | null, matches: null as Set<GNode> | null, off: new Set<string>(), days: null as DayPick })
  live.current.pinned = pinned
  live.current.external = ext
  live.current.matches = lit
  live.current.off = new Set(off)
  live.current.days = days
  const repaint = useRef<() => void>(() => undefined)
  /** Zoom from the buttons: a factor around the middle of the graph, or null to go back to the whole graph. */
  const zoomBy = useRef<(factor: number | null) => void>(() => undefined)
  /** Light one note up while the pointer is on its row in the search list. */
  const peek = (n: GNode | null) => {
    live.current.hover = n
    setFocusNode(n)
    repaint.current()
  }
  const openHit = (n: GNode) => {
    setPinned(n)
    onOpen(n)
  }

  useEffect(() => repaint.current(), [pinned, ext, lit, off, days])

  useEffect(() => {
    setPinned(null)
    setFocusNode(null)
    setQuery('')
    setZoom(1)
  }, [model])

  useEffect(() => {
    const el = root.current
    const cv = canvas.current
    if (!el || !cv || !model || !layout) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const { nodes, links, by, groups } = model
    const hubs: Record<string, GNode[]> = Object.fromEntries(groups.map(g => [g.id, [...(by[g.id] ?? [])].sort((a, b) => b.deg - a.deg).slice(0, 8)]))
    const st = { w: 0, h: 0, dock: 0, rs: 1, dpr: 1, kx: 1, ky: 1, shown: null as GNode | null, dim: 0, drag: null as GNode | null, moved: false, heat: 0,
      z: 1, px: 0, py: 0, pan: null as { x: number; y: number; px: number; py: number } | null }
    const midY = () => (st.h - st.dock) / 2 + 6
    let C: Record<string, Rgb> = {}
    let family = 'sans-serif'
    let dark = true
    const rgba = (c: Rgb | undefined, a: number) => (c ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : `rgba(128,128,128,${a})`)

    const readTheme = () => {
      const probe = document.createElement('i')
      probe.style.display = 'none'
      el.append(probe)
      const rgb = (name: string): Rgb => {
        probe.style.color = `var(${name})`
        return (getComputedStyle(probe).color.match(/[\d.]+/g) ?? ['128', '128', '128']).slice(0, 3).map(Number) as Rgb
      }
      C = { bg: rgb('--hd-canvas'), text: rgb('--hd-text'), text2: rgb('--hd-text-2'), text3: rgb('--hd-text-3') }
      for (const s of ['people', 'projects', 'decisions', 'concepts', 'papers']) C[s] = rgb(`--hd-g-${s}`)
      for (let d = 0; d < DAY_SPAN; d++) C[`day${d}`] = rgb(`--hd-day-${d}`)
      probe.remove()
      const hd = el.closest('.hd') as HTMLElement | null
      family = hd ? getComputedStyle(hd).fontFamily : family
      dark = hd?.dataset.theme !== 'light'
    }
    const focus = () => live.current.hover ?? live.current.external ?? live.current.pinned
    const visible = (n: GNode) => !live.current.off.has(n.group)
    const overlap = (a: number[], b: number[]) => a[0]! < b[2]! && a[2]! > b[0]! && a[1]! < b[3]! && a[3]! > b[1]!
    const fitScale = () => {
      const kx = (st.w / 2 - 56) / layout.extent.x
      const ky = ((st.h - st.dock) / 2 - 44) / layout.extent.y
      const k = Math.min(kx, ky)
      st.kx = Math.min(kx, k * 1.6)
      st.ky = Math.min(ky, k * 1.15)
      st.rs = Math.max(nodes.length > 300 ? 0.45 : 0.62, Math.min(1.2, k || 1))
    }

    const paint = (ts: number) => {
      const t = REDUCED ? 0 : ts / 1000
      const { w, h: H, kx, ky } = st
      if (!w) return
      const cx = w / 2 + st.px
      const cy = midY() + st.py
      const floor = H - st.dock
      // zooming spreads notes apart faster than it grows them, so a dense lobe opens up
      const rs = st.rs * Math.sqrt(st.z)
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0)
      ctx.clearRect(0, 0, w, H)
      if (st.heat > 0.02) {
        layout.tick(st.heat)
        st.heat *= st.drag ? 1 : 0.94
      }
      for (const n of nodes) {
        const wob = REDUCED || n === st.drag ? 0 : 1.1
        n.sx = cx + (n.x - layout.mid.x + Math.sin(t * 0.32 + n.phase) * wob) * kx * st.z
        n.sy = cy + (n.y - layout.mid.y + Math.cos(t * 0.27 + n.phase * 1.7) * wob) * ky * st.z
      }
      const f = focus()
      const q = live.current.matches
      const dp = live.current.days
      const oneDay = typeof dp === 'number' ? dp : null
      if (f) st.shown = f
      const near = st.shown ? new Set([st.shown, ...st.shown.adj]) : null
      const ease = REDUCED ? 1 : 0.16
      st.dim += ((f || q || oneDay !== null ? 1 : 0) - st.dim) * ease
      if (!f && st.dim < 0.02) st.shown = null
      for (const n of nodes) {
        const target = !visible(n) ? 0.05 : f ? (near!.has(n) ? 1 : 0.14) : q ? (q.has(n) ? 1 : 0.14) : oneDay !== null ? (n.age === oneDay ? 1 : 0.12) : 1
        n.a += (target - n.a) * ease
      }
      const dim = st.dim
      const rest = 1 - 0.78 * dim
      const shown = (l: { source: GNode; target: GNode }) => visible(l.source) && visible(l.target)

      // 1 areas: a soft wash behind each lobe, and its name outside it
      const placed: number[][] = []
      const gpos: Record<string, { lx: number; ly: number }> = {}
      ctx.font = `600 12px ${family}`
      ctx.textBaseline = 'middle'
      for (const g of groups) {
        const list = by[g.id] ?? []
        if (live.current.off.has(g.id) || !list.length) continue
        let mx = 0
        let my = 0
        let far = 0
        for (const n of list) { mx += n.sx; my += n.sy }
        mx /= list.length
        my /= list.length
        for (const n of list) far = Math.max(far, Math.hypot(n.sx - mx, n.sy - my))
        const wash = ctx.createRadialGradient(mx, my, 0, mx, my, far + 26)
        wash.addColorStop(0, rgba(C[g.slot], (dark ? 0.1 : 0.09) * rest))
        wash.addColorStop(0.7, rgba(C[g.slot], (dark ? 0.05 : 0.045) * rest))
        wash.addColorStop(1, rgba(C[g.slot], 0))
        ctx.fillStyle = wash
        ctx.beginPath()
        ctx.arc(mx, my, far + 26, 0, Math.PI * 2)
        ctx.fill()
        const ux = mx - cx
        const uy = my - cy
        const ul = Math.hypot(ux, uy) || 1
        const tw = ctx.measureText(g.label).width + 22
        const lx = Math.max(10 + tw / 2, Math.min(w - 10 - tw / 2, mx + (ux / ul) * (far + 14 + (Math.abs(ux / ul) * tw) / 2)))
        const ly = Math.max(14, Math.min(floor - 12, my + (uy / ul) * (far + 18)))
        placed.push([lx - tw / 2, ly - 9, lx + tw / 2, ly + 9])
        gpos[g.id] = { lx, ly }
      }

      // 2 links: a gentle curve across areas, a straight hair inside one
      ctx.lineWidth = 1
      ctx.strokeStyle = rgba(C.text3, (dark ? 0.085 : 0.1) * rest)
      ctx.beginPath()
      for (const l of links) {
        if (!l.cross || !shown(l)) continue
        const mx = (l.source.sx + l.target.sx) / 2
        const my = (l.source.sy + l.target.sy) / 2
        ctx.moveTo(l.source.sx, l.source.sy)
        ctx.quadraticCurveTo(mx + (cx - mx) * 0.38, my + (cy - my) * 0.38, l.target.sx, l.target.sy)
      }
      ctx.stroke()
      for (const g of groups) {
        ctx.strokeStyle = rgba(C[g.slot], (dark ? 0.3 : 0.38) * rest)
        ctx.beginPath()
        for (const l of links) {
          if (!l.cross && l.source.group === g.id && shown(l)) {
            ctx.moveTo(l.source.sx, l.source.sy)
            ctx.lineTo(l.target.sx, l.target.sy)
          }
        }
        ctx.stroke()
      }
      if (st.shown && dim > 0.02) {
        ctx.strokeStyle = rgba(C.text, 0.55 * dim)
        ctx.beginPath()
        for (const l of links) {
          if ((l.source === st.shown || l.target === st.shown) && shown(l)) {
            ctx.moveTo(l.source.sx, l.source.sy)
            ctx.lineTo(l.target.sx, l.target.sy)
          }
        }
        ctx.stroke()
      } else if (q && !f) {
        ctx.strokeStyle = rgba(C.text, 0.4 * dim)
        ctx.beginPath()
        for (const l of links) {
          if (q.has(l.source) && q.has(l.target) && shown(l)) {
            ctx.moveTo(l.source.sx, l.source.sy)
            ctx.lineTo(l.target.sx, l.target.sy)
          }
        }
        ctx.stroke()
      }

      // 3 notes: flat discs with a hairline of the background so neighbours stay apart.
      // Search hits glow first, under their discs, with a slow breath.
      const glow = q && !f ? (REDUCED ? 0.8 : 0.65 + 0.35 * Math.sin(t * 2.2)) * dim : 0
      if (glow > 0.02) {
        for (const n of q!) {
          if (!visible(n)) continue
          const r = n.r * rs + 13
          const halo = ctx.createRadialGradient(n.sx, n.sy, n.r * rs * 0.5, n.sx, n.sy, r)
          halo.addColorStop(0, rgba(C[n.slot], 0.7 * glow))
          halo.addColorStop(1, rgba(C[n.slot], 0))
          ctx.fillStyle = halo
          ctx.beginPath()
          ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      for (const n of nodes) {
        const r = n.r * rs * (n === f ? 1.25 : 1)
        ctx.globalAlpha = n.a
        // "바뀐 날": recent notes take their day's colour; older ones fade to grey
        ctx.fillStyle = dp === null ? rgba(C[n.slot], 1) : n.age < DAY_SPAN ? rgba(C[`day${n.age}`], 1) : rgba(C.text3, 0.35)
        ctx.beginPath()
        ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2)
        ctx.fill()
        if (r > 2.6) {
          ctx.strokeStyle = rgba(C.bg, 0.9)
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }
      if (glow > 0.02) {
        ctx.globalAlpha = 1
        ctx.strokeStyle = rgba(C.text, 0.85 * dim)
        ctx.lineWidth = 1.25
        for (const n of q!) {
          if (!visible(n)) continue
          ctx.beginPath()
          ctx.arc(n.sx, n.sy, n.r * rs + 3, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      // notes changed today: a slow ring that swells and fades
      const beat = REDUCED ? 0.35 : (t / 3.6) % 1
      ctx.lineWidth = 1
      for (const n of nodes) {
        if (!n.editedToday || n.a <= 0.5) continue
        ctx.globalAlpha = (1 - beat) * 0.7
        ctx.strokeStyle = dp === null ? rgba(C[n.slot], 1) : rgba(C.day0, 1)
        ctx.beginPath()
        ctx.arc(n.sx, n.sy, n.r * rs + 2.5 + beat * 7, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      if (f) {
        ctx.strokeStyle = rgba(C.text, 0.9)
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.arc(f.sx, f.sy, f.r * rs * 1.25 + 4, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 4 area names with counts
      for (const g of groups) {
        const p = gpos[g.id]
        if (!p) continue
        ctx.font = `600 12px ${family}`
        const count = String(by[g.id]?.length ?? 0)
        const lw = ctx.measureText(g.label).width
        ctx.lineWidth = 4
        ctx.lineJoin = 'round'
        ctx.strokeStyle = rgba(C.bg, 0.9)
        ctx.globalAlpha = 1 - 0.5 * dim
        const x0 = p.lx - (lw + 22) / 2
        ctx.textAlign = 'left'
        ctx.strokeText(g.label, x0, p.ly)
        ctx.fillStyle = rgba(C[g.slot], 1)
        ctx.fillText(g.label, x0, p.ly)
        ctx.font = `400 11px ${family}`
        ctx.strokeText(count, x0 + lw + 5, p.ly)
        ctx.fillStyle = rgba(C.text3, 1)
        ctx.fillText(count, x0 + lw + 5, p.ly)
        ctx.globalAlpha = 1
      }

      // 5 note names: only where they touch no note and no other name; the focused note always
      ctx.textAlign = 'left'
      ctx.lineJoin = 'round'
      const seatFor = (n: GNode, strong: boolean, allow: number) => {
        ctx.font = `${strong ? 600 : 500} ${strong ? 13 : 12}px ${family}`
        const tw = ctx.measureText(n.title).width
        const gap = n.r * rs + 6
        const seats = [[n.sx + gap, n.sy], [n.sx - gap - tw, n.sy], [n.sx - tw / 2, n.sy + gap + 8], [n.sx - tw / 2, n.sy - gap - 8],
          [n.sx + gap + 8, n.sy - 15], [n.sx + gap + 8, n.sy + 15], [n.sx - gap - 8 - tw, n.sy - 15], [n.sx - gap - 8 - tw, n.sy + 15]]
        let best: { x: number; y: number; box: number[]; cost: number; i: number } | null = null
        seats.forEach(([x, y], i) => {
          const box = [x! - 3, y! - 9, x! + tw + 3, y! + 9]
          if (box[0]! < 6 || box[2]! > w - 6 || box[1]! < 6 || box[3]! > floor - 4) return
          if (placed.some(b => overlap(box, b))) return
          let hits = 0
          for (const o of nodes) if (o !== n && o.a > 0.5 && o.sx + o.r > box[0]! && o.sx - o.r < box[2]! && o.sy + o.r > box[1]! && o.sy - o.r < box[3]!) hits++
          if (hits > allow) return
          const cost = hits * 2 + i * 0.2 - (n.seat === i + 1 ? 1.5 : 0)
          if (!best || cost < best.cost) best = { x: x!, y: y!, box, cost, i: i + 1 }
        })
        if (!best && strong) best = { x: seats[0]![0]!, y: seats[0]![1]!, box: [seats[0]![0]! - 3, n.sy - 9, seats[0]![0]! + tw + 3, n.sy + 9], cost: 0, i: 1 }
        if (best) n.seat = (best as { i: number }).i
        return best as { x: number; y: number; box: number[] } | null
      }
      const kept = new Set<GNode>()
      const write = (n: GNode, seat: { x: number; y: number; box: number[] }, strong: boolean) => {
        placed.push(seat.box)
        kept.add(n)
        ctx.font = `${strong ? 600 : 500} ${strong ? 13 : 12}px ${family}`
        ctx.lineWidth = 4
        ctx.strokeStyle = rgba(C.bg, 0.92)
        ctx.strokeText(n.title, seat.x, seat.y)
        ctx.fillStyle = strong ? rgba(C.text, 1) : rgba(C.text2, 1)
        ctx.fillText(n.title, seat.x, seat.y)
      }
      if (f) {
        const s = seatFor(f, true, 99)
        if (s) write(f, s, true)
        for (const n of [...f.adj].filter(visible).sort((a, b) => b.deg - a.deg).slice(0, 10)) {
          const seat = seatFor(n, false, 1)
          if (seat) write(n, seat, false)
        }
      } else if (q) {
        for (const n of [...q].filter(visible).sort((a, b) => b.deg - a.deg).slice(0, Math.round(14 * st.z))) {
          const seat = seatFor(n, false, 1)
          if (seat) write(n, seat, false)
        }
      } else if (st.z > 1.4) {
        // zoomed in: name every note on screen that has room, most-linked first
        const onScreen = nodes.filter(n => visible(n) && n.sx > 0 && n.sx < w && n.sy > 0 && n.sy < floor)
        for (const n of onScreen.sort((a, b) => b.deg - a.deg).slice(0, 80)) {
          const seat = seatFor(n, false, 0)
          if (seat) write(n, seat, false)
        }
      } else {
        for (const g of groups) {
          if (live.current.off.has(g.id)) continue
          let count = 0
          const order = [...(hubs[g.id] ?? [])].sort((a, b) => Number(b.seat > 0) - Number(a.seat > 0))
          for (const n of order) {
            if (count === 2) break
            const seat = seatFor(n, false, n.seat ? 1 : 0)
            if (seat) {
              write(n, seat, false)
              count++
            }
          }
        }
      }
      for (const n of nodes) if (!kept.has(n)) n.seat = 0
    }

    let raf = 0
    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const frame = (ts: number) => {
      raf = 0
      paint(ts)
      if ((!REDUCED || st.heat > 0.02 || st.dim > 0.02) && !document.hidden) request()
    }
    repaint.current = request
    const resize = () => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      st.w = r.width
      st.h = r.height
      st.dpr = window.devicePixelRatio || 1
      cv.width = Math.round(r.width * st.dpr)
      cv.height = Math.round(r.height * st.dpr)
      st.dock = dock.current?.offsetHeight ?? 66
      fitScale()
      paint(performance.now())
      request()
    }
    readTheme()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    const onVis = () => !document.hidden && request()
    document.addEventListener('visibilitychange', onVis)

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top] as const
    }
    const hit = (x: number, y: number) => {
      let best: GNode | null = null
      let bd = 14 * 14
      for (const n of nodes) {
        if (!visible(n)) continue
        const d = (n.sx - x) ** 2 + (n.sy - y) ** 2
        if (d < bd) { bd = d; best = n }
      }
      return best
    }
    const move = (e: PointerEvent) => {
      const [x, y] = local(e)
      if (st.pan) {
        if (Math.hypot(x - st.pan.x, y - st.pan.y) > 3) st.moved = true
        st.px = st.pan.px + x - st.pan.x
        st.py = st.pan.py + y - st.pan.y
        request()
        return
      }
      if (st.drag) {
        st.moved = true
        st.drag.fx = (x - st.w / 2 - st.px) / (st.kx * st.z) + layout.mid.x
        st.drag.fy = (y - midY() - st.py) / (st.ky * st.z) + layout.mid.y
        st.drag.x = st.drag.fx
        st.drag.y = st.drag.fy
        st.heat = 0.3
        request()
        return
      }
      const n = hit(x, y)
      if (n !== live.current.hover) {
        live.current.hover = n
        cv.style.cursor = n ? 'pointer' : 'default'
        setFocusNode(n)
        request()
      }
    }
    const down = (e: PointerEvent) => {
      const [x, y] = local(e)
      const n = hit(x, y)
      st.moved = false
      if (n) st.drag = n
      else {
        // empty space: drag to pan; a click without moving still lets go of the pinned note
        st.pan = { x, y, px: st.px, py: st.py }
        cv.style.cursor = 'grabbing'
      }
      cv.setPointerCapture(e.pointerId)
    }
    const up = () => {
      const d = st.drag
      if (d) {
        d.fx = null
        d.fy = null
        if (!st.moved) {
          setPinned(d)
          onOpen(d)
        }
      }
      if (st.pan) {
        if (!st.moved) setPinned(null)
        cv.style.cursor = 'default'
      }
      st.drag = null
      st.pan = null
      request()
    }
    const setView = (v: Zoom) => {
      st.z = v.z
      st.px = v.px
      st.py = v.py
      setZoom(v.z)
      request()
    }
    // wheel or two-finger scroll zooms around the pointer; a trackpad pinch arrives as a wheel with ctrlKey
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = cv.getBoundingClientRect()
      setView(zoomAt(st, e.clientX - r.left, e.clientY - r.top, st.w / 2, midY(), Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))))
    }
    zoomBy.current = factor => setView(factor === null ? { z: 1, px: 0, py: 0 } : zoomAt(st, st.w / 2, midY(), st.w / 2, midY(), factor))
    const leave = () => {
      if (!st.drag && live.current.hover) {
        live.current.hover = null
        setFocusNode(null)
        request()
      }
    }
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerdown', down)
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointerleave', leave)
    cv.addEventListener('wheel', wheel, { passive: false })
    return () => {
      cv.removeEventListener('wheel', wheel)
      zoomBy.current = () => undefined
      ro.disconnect()
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVis)
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerdown', down)
      cv.removeEventListener('pointerup', up)
      cv.removeEventListener('pointerleave', leave)
      repaint.current = () => undefined
    }
  }, [model, layout, theme, onOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toUpperCase()
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag) && !(document.activeElement as HTMLElement | null)?.isContentEditable) {
        e.preventDefault()
        search.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const nodes = model?.nodes ?? []
  const top = useMemo(() => [...nodes].sort((a, b) => b.deg - a.deg)[0] ?? null, [nodes])
  const f = focusNode ?? ext ?? pinned
  const n = f ?? top
  const group = model?.groups.find(g => g.id === n?.group)
  const note = !f ? S.mostLinked : pinned === f && !focusNode ? S.pinned : ''
  const edited = n ? n.age : 0
  const near = n ? [...n.adj].sort((a, b) => b.deg - a.deg).slice(0, 4).map(a => a.title) : []

  return (
    <section aria-label={S.graphTitle} className="hd-graph" ref={root}>
      <canvas aria-hidden="true" ref={canvas} />
      <div className="hd-hud hd-hud--title">
        <div className="hd-hud__row">
          <h2>{S.graphTitle}</h2>
          <ViewSeg onView={onView} view={view} />
        </div>
        <p>
          {loading ? S.loading : error ? error : S.graphCounts(nodes.length, model?.links.length ?? 0)}
          {!loading && !error ? <b>{S.changedToday(model?.changedToday ?? 0)}</b> : null}
        </p>
        {model && !loading && !error ? <DayStrip byAge={model.byAge} days={days} onDays={setDays} /> : null}
        {model && !loading && !error && hasMarks && onMark ? <MarkStrip counts={markCounts} mark={mark} onMark={onMark} /> : null}
      </div>
      <div className="hd-hud hd-hud--search">
        <label className="hd-search">
          <svg className="hd-ui" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.3" /><path d="m10.3 10.3 3.2 3.2" /></svg>
          <input
            aria-label={S.findInGraph}
            autoComplete="off"
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') {
                setQuery('')
                e.currentTarget.blur()
              } else if (e.key === 'Enter' && hits.length) {
                openHit(hits[0]!)
              }
            }}
            placeholder={S.findNote}
            ref={search}
            spellCheck={false}
            type="search"
            value={query}
          />
          <output>{matches ? S.hitCount(hits.length) : <span className="hd-kbd">/</span>}</output>
        </label>
        {matches ? (
          hits.length ? (
            <ul aria-label={S.hitsLabel} className="hd-hits">
              {hits.slice(0, HIT_SHOW).map(n => (
                <li key={n.id}>
                  <button
                    onBlur={() => peek(null)}
                    onClick={() => openHit(n)}
                    onFocus={() => peek(n)}
                    onMouseEnter={() => peek(n)}
                    onMouseLeave={() => peek(null)}
                    style={{ '--gc': `var(--hd-g-${n.slot})` } as React.CSSProperties}
                    title={n.id}
                    type="button"
                  >
                    <i />
                    <span>{n.title}</span>
                  </button>
                </li>
              ))}
              {hits.length > HIT_SHOW ? <li className="hd-hits__more">{S.moreHits(hits.length - HIT_SHOW)}</li> : null}
            </ul>
          ) : (
            <p className="hd-hits__more">{S.noHits}</p>
          )
        ) : null}
      </div>
      <div aria-label={S.zoom} className="hd-hud hd-hud--zoom" role="group">
        <button aria-label={S.zoomOut} onClick={() => zoomBy.current(1 / 1.4)} type="button">−</button>
        <button onClick={() => zoomBy.current(null)} title={S.fitAll} type="button">{`${Math.round(zoom * 100)}%`}</button>
        <button aria-label={S.zoomIn} onClick={() => zoomBy.current(1.4)} type="button">+</button>
      </div>
      {lock ? <div className="hd-hud hd-hud--lock">{lock}</div> : null}
      <div className="hd-hud hd-hud--dock" ref={dock}>
        <div aria-live="polite" className="hd-focus__head">
          {n ? (
            <>
              <span className="hd-focus__kind" style={{ '--gc': `var(--hd-g-${n.slot})` } as React.CSSProperties}><i />{group?.label}</span>
              <button className="hd-focus__name" onClick={() => onOpen(n)} title={S.clickToRead} type="button">{n.title}</button>
              <span className="hd-focus__state">{note}</span>
            </>
          ) : null}
        </div>
        <div className="hd-hint">{S.graphHint}</div>
        <div className="hd-focus__facts">
          {n ? (
            <>
              <span><b>{n.deg}</b>{S.links}</span>
              <span><b>{n.adj.filter(a => a.group !== n.group).length}</b>{S.otherAreas}</span>
              <span>{n.age === 0 ? S.editedToday : <><b>{S.editedDays(edited)}</b>{S.editedAgo}</>}</span>
              <span className="hd-focus__near">{S.neighbours(near.join(' · '), n.adj.length - 4)}</span>
            </>
          ) : null}
        </div>
        <div aria-label={S.areas} className="hd-legend" role="group">
          {(model?.groups ?? []).map(g => (
            <button
              aria-pressed={!off.includes(g.id)}
              className="hd-legend__btn"
              key={g.id}
              onClick={() => onToggleGroup(g.id)}
              style={{ '--gc': `var(--hd-g-${g.slot})` } as React.CSSProperties}
              title={S.toggleArea(g.label)}
              type="button"
            >
              <i />
              <span>{g.label}</span>
              <span>{g.locked ? S.lockedCount(g.count) : model?.by[g.id]?.length ?? 0}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

/** "바뀐 날": a switch, then one chip per recent day in that day's colour. A chip shows only that day's notes. */
export function DayStrip({ byAge, days, onDays }: { byAge: number[]; days: DayPick; onDays: (d: DayPick) => void }) {
  return (
    <div aria-label={S.byDay} className="hd-days" role="group">
      <button aria-pressed={days !== null} className="hd-days__all" onClick={() => onDays(days === null ? 'all' : null)} title={S.byDayTitle} type="button">
        {S.dayChanged}
      </button>
      {days !== null
        ? byAge.map((count, d) => (
          <button
            aria-pressed={days === d}
            className="hd-days__chip"
            disabled={!count}
            key={d}
            onClick={() => onDays(days === d ? 'all' : d)}
            style={{ '--gc': `var(--hd-day-${d})` } as React.CSSProperties}
            title={S.onlyDay(dayLabel(d), count)}
            type="button"
          >
            <i />
            <span>{dayLabel(d)}</span>
            <span>{count}</span>
          </button>
        ))
        : null}
    </div>
  )
}

/** "읽은 상태": one chip per reading/review state. A chip lights up only those notes; pressing it again lets go. */
export function MarkStrip({ counts, mark, onMark }: { counts: number[]; mark: Mark; onMark: (m: Mark) => void }) {
  return (
    <div aria-label={S.byMark} className="hd-days hd-marks" role="group">
      <span className="hd-marks__label">{S.markLabel}</span>
      {MARKS.map((m, i) => (
        <button
          aria-pressed={mark === m.id}
          className="hd-days__chip"
          disabled={!counts[i]}
          key={m.id}
          onClick={() => onMark(mark === m.id ? null : m.id)}
          style={{ '--gc': m.status === 'done' ? 'var(--hd-ok)' : 'var(--hd-accent)' } as React.CSSProperties}
          title={S.onlyMark(m.key === 'read' ? 'Reading-Status' : 'Verified', m.status === 'done' ? '✅ Done' : '▶️ In progress', counts[i] ?? 0)}
          type="button"
        >
          <i />
          <span>{S.marks[m.id] ?? m.label}</span>
          <span>{counts[i]}</span>
        </button>
      ))}
    </div>
  )
}
