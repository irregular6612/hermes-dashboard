/** Layout with d3-force: charge, springs (short inside an area, long and weak across), a pull toward each
 *  area's lobe, and collision. Settled up front; the paint loop ticks it again only while a note is dragged. */
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type Simulation } from 'd3-force'

import { type GLink, type GNode, type GraphModel, mulberry32 } from './model'

export interface Layout {
  sim: Simulation<GNode, GLink>
  extent: { x: number; y: number }
  mid: { x: number; y: number }
  tick: (alpha: number) => void
  measure: () => void
}

export function makeLayout(model: GraphModel): Layout {
  const N = Math.max(1, model.nodes.length)
  const R = 9.6 * Math.sqrt(N)
  const lobe: Record<string, { x: number; y: number }> = {}
  for (const g of model.groups) lobe[g.id] = { x: Math.cos((g.angle * Math.PI) / 180) * R, y: Math.sin((g.angle * Math.PI) / 180) * R }
  const rnd = mulberry32(7)
  for (const n of model.nodes) {
    const c = lobe[n.group] ?? { x: 0, y: 0 }
    const a = rnd() * 6.283
    const d = Math.sqrt(rnd()) * R * 0.45
    n.x = c.x + Math.cos(a) * d
    n.y = c.y + Math.sin(a) * d
  }
  const sim = forceSimulation<GNode, GLink>(model.nodes)
    .force('charge', forceManyBody<GNode>().strength(-26).distanceMax(170))
    .force('link', forceLink<GNode, GLink>(model.links).distance(l => (l.cross ? 120 : 31)).strength(l => (l.cross ? 0.015 : 0.45)))
    .force('x', forceX<GNode>(n => lobe[n.group]?.x ?? 0).strength(0.07))
    .force('y', forceY<GNode>(n => lobe[n.group]?.y ?? 0).strength(0.07))
    .force('collide', forceCollide<GNode>(n => n.r + 2.5))
    .velocityDecay(0.45)
    .stop()
  sim.alpha(1)
  for (let i = 0; i < 300; i++) sim.tick()
  const layout: Layout = {
    sim,
    extent: { x: 1, y: 1 },
    mid: { x: 0, y: 0 },
    tick(alpha: number) {
      sim.alpha(alpha)
      sim.tick()
    },
    measure() {
      let x0 = Infinity
      let x1 = -Infinity
      let y0 = Infinity
      let y1 = -Infinity
      for (const n of model.nodes) {
        x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y)
      }
      if (!Number.isFinite(x0)) { x0 = x1 = y0 = y1 = 0 }
      layout.extent = { x: (x1 - x0) / 2 + 14, y: (y1 - y0) / 2 + 14 }
      layout.mid = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }
    }
  }
  layout.measure()
  return layout
}
