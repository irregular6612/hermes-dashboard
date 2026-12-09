/** Resizing and rearranging the page: drag handles between areas (Splitter) and a movable box around each panel
 *  (Slot). The layout itself lives in ../layout.ts; the page owns the state and passes these callbacks. */
import { createContext, type ReactNode, useContext, useRef } from 'react'

import type { Col } from '../layout'
import { S } from '../i18n'

export function Splitter({ axis, label, className, onStart, onDrag, onEnd, onReset }: {
  axis: 'x' | 'y'
  label: string
  className?: string
  onStart: () => void
  /** cumulative pointer movement since the drag started, in px */
  onDrag: (delta: number) => void
  onEnd: () => void
  onReset?: () => void
}) {
  const from = useRef<number | null>(null)
  const stop = () => {
    if (from.current === null) return
    from.current = null
    document.documentElement.classList.remove('hd-resizing', `hd-resizing--${axis}`)
    onEnd()
  }
  return (
    <div
      aria-label={label}
      aria-orientation={axis === 'x' ? 'vertical' : 'horizontal'}
      className={`hd-split hd-split--${axis}${className ? ` ${className}` : ''}`}
      onDoubleClick={onReset}
      onKeyDown={e => {
        const step = { ArrowLeft: -16, ArrowRight: 16, ArrowUp: -16, ArrowDown: 16 }[e.key]
        if (step === undefined || (axis === 'x') !== (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return
        e.preventDefault()
        onStart()
        onDrag(step)
        onEnd()
      }}
      onLostPointerCapture={stop}
      onPointerDown={e => {
        if (e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        from.current = axis === 'x' ? e.clientX : e.clientY
        document.documentElement.classList.add('hd-resizing', `hd-resizing--${axis}`)
        onStart()
      }}
      onPointerMove={e => {
        if (from.current !== null) onDrag((axis === 'x' ? e.clientX : e.clientY) - from.current)
      }}
      onPointerUp={stop}
      role="separator"
      tabIndex={0}
      title={S.resizeTitle(label)}
    />
  )
}

export interface DragApi {
  dragging: string | null
  over: { id: string; after: boolean } | { col: Col } | null
  start: (id: string) => void
  end: () => void
  hover: (target: { id: string; after: boolean } | { col: Col }) => void
  /** drop on a panel (before or after it) or on the empty part of a column */
  drop: (col: Col, target: { id: string; after: boolean } | null) => void
  nudge: (id: string, by: -1 | 1) => void
}
export const DragContext = createContext<DragApi | null>(null)

export function Slot({ id, col, label, children, tail }: {
  id: string
  col: Col
  label: string
  children: ReactNode
  /** extra content at the slot's edge, e.g. the splitter to the next deck column */
  tail?: ReactNode
}) {
  const d = useContext(DragContext)
  const over = d?.over && 'id' in d.over && d.over.id === id ? d.over : null
  const horizontal = col === 'deck'
  const where = (e: React.DragEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return horizontal ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2
  }
  return (
    <div
      className={`hd-slot${d?.dragging === id ? ' is-dragging' : ''}${over ? (over.after ? ' is-drop-after' : ' is-drop-before') : ''}`}
      data-panel={id}
      onDragOver={e => {
        if (!d?.dragging) return
        e.preventDefault()
        e.stopPropagation()
        e.dataTransfer.dropEffect = 'move'
        const after = where(e)
        if (!over || over.after !== after) d.hover({ id, after })
      }}
      onDrop={e => {
        if (!d?.dragging) return
        e.preventDefault()
        e.stopPropagation()
        d.drop(col, { id, after: where(e) })
      }}
    >
      <button
        aria-label={S.moveLabel(label)}
        className="hd-grip"
        draggable
        onDragEnd={() => d?.end()}
        onDragStart={e => {
          e.dataTransfer.setData('application/x-hd-panel', id)
          e.dataTransfer.effectAllowed = 'move'
          const box = e.currentTarget.parentElement
          if (box) e.dataTransfer.setDragImage(box, 16, 14)
          d?.start(id)
        }}
        onKeyDown={e => {
          const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key] as -1 | 1 | undefined
          if (!by) return
          e.preventDefault()
          d?.nudge(id, by)
        }}
        title={S.moveTitle(label)}
        type="button"
      >
        <svg aria-hidden="true" className="hd-ui" viewBox="0 0 8 14">
          <circle cx="2" cy="2" r="1" /><circle cx="6" cy="2" r="1" />
          <circle cx="2" cy="7" r="1" /><circle cx="6" cy="7" r="1" />
          <circle cx="2" cy="12" r="1" /><circle cx="6" cy="12" r="1" />
        </svg>
      </button>
      {children}
      {tail}
    </div>
  )
}

/** A column (or the deck) that takes a panel dropped on its empty part; the panel goes to the end. */
export function Zone({ col, className, style, inert, children }: {
  col: Col
  className: string
  style?: React.CSSProperties
  inert?: boolean
  children: ReactNode
}) {
  const d = useContext(DragContext)
  const active = !!d?.over && 'col' in d.over && d.over.col === col
  return (
    <div
      className={`${className}${active ? ' is-drop-end' : ''}`}
      data-zone={col}
      inert={inert}
      onDragOver={e => {
        if (!d?.dragging) return
        e.preventDefault()
        if (!active) d.hover({ col })
      }}
      onDrop={e => {
        if (!d?.dragging) return
        e.preventDefault()
        d.drop(col, null)
      }}
      style={style}
    >
      {children}
    </div>
  )
}
