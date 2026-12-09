import { createContext, type ReactNode, useContext, useState } from 'react'

import { Icon } from '../icons'
import type { SourceMark } from '../model'
import { S } from '../i18n'

/** A row of fine ticks; segments laid end to end, each exactly value ÷ max wide.
 *  `over` draws a solid band across the ticks from the left edge, value ÷ max wide (a subset shown on top). */
export function Meter({ segs, max = 100, mark, label, plain, over }: {
  segs: { value: number; color: string }[]
  max?: number
  mark?: number | null
  label?: string
  plain?: boolean
  over?: { value: number; color: string } | null
}) {
  let acc = 0
  const stops: string[] = []
  for (const seg of segs) {
    const a = (acc / max) * 100
    const b = ((acc + seg.value) / max) * 100
    stops.push(`${seg.color} ${a}%`, `${seg.color} ${b}%`)
    acc += seg.value
  }
  stops.push(`var(--hd-tick) ${(acc / max) * 100}%`, 'var(--hd-tick) 100%')
  return (
    <div aria-label={label} className={`hd-meter${plain ? ' hd-meter--plain' : ''}`} role="img">
      <div className="hd-meter__ticks" style={{ background: `linear-gradient(to right, ${stops.join(', ')})` }} />
      {over && over.value > 0 ? (
        <i className="hd-meter__over" style={{ width: `${Math.min(100, (over.value / max) * 100)}%`, background: over.color }} />
      ) : null}
      {mark != null ? <i className="hd-meter__mark" style={{ left: `${Math.max(0, Math.min(100, mark))}%` }} /> : null}
    </div>
  )
}

/** 1 = high (three bars) … 3 = low (one bar); null = no priority (no bar lit). */
export function PriorityBars({ level, className }: { level: number | null; className?: string }) {
  const on = level ? 4 - level : 0
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 12 12">
      <rect className={on >= 1 ? 'on' : ''} height={3.5} rx={0.6} width={2.4} x={1} y={7.5} />
      <rect className={on >= 2 ? 'on' : ''} height={6.5} rx={0.6} width={2.4} x={4.8} y={4.5} />
      <rect className={on >= 3 ? 'on' : ''} height={9.5} rx={0.6} width={2.4} x={8.6} y={1.5} />
    </svg>
  )
}

/** Which sections are folded, and how to fold one (remembered in ctx.storage by the page). */
export const FoldContext = createContext<{
  folded: Record<string, boolean>
  toggle: (id: string) => void
  sources?: ReadonlyMap<string, SourceMark[]>
}>({
  folded: {},
  toggle: () => undefined
})

/** A section with the design's head; the title folds the body away (accordion). */
export function Sec({ id, title, meta, className, children }: {
  id: string
  title: string
  meta?: ReactNode
  className?: string
  children?: ReactNode
}) {
  const { folded, sources, toggle } = useContext(FoldContext)
  const closed = !!folded[id]
  return (
    <section className={`hd-sec${className ? ` ${className}` : ''}${closed ? ' is-folded' : ''}`} data-sec={id}>
      <header className="hd-sec__head">
        <button aria-controls={`hd-body-${id}`} aria-expanded={!closed} className="hd-sec__toggle" onClick={() => toggle(id)} type="button">
          <h2>{title}</h2>
          <svg aria-hidden="true" className="hd-ui hd-sec__chev" viewBox="0 0 10 10">
            <path d="M2.5 3.8 5 6.3l2.5-2.5" />
          </svg>
        </button>
        <span className="hd-sec__meta">
          {sources?.get(id)?.map(mark => <Icon bad={mark.bad} key={mark.key} name={mark.key} title={mark.title} />)}
          {typeof meta === 'string' ? <span className="hd-sec__note" title={meta}>{meta}</span> : meta}
        </span>
      </header>
      {closed ? null : <div className="hd-sec__body" id={`hd-body-${id}`}>{children}</div>}
    </section>
  )
}

/** A small "check again" button for a panel's head; it spins and ignores clicks until the check is done. */
export function RefreshButton({ label, onRefresh }: { label: string; onRefresh: () => Promise<unknown> }) {
  const [busy, setBusy] = useState(false)
  return (
    <button
      aria-busy={busy}
      aria-label={S.checkAgainLabel(label)}
      className={`hd-iconbtn hd-refresh${busy ? ' is-busy' : ''}`}
      disabled={busy}
      onClick={() => {
        setBusy(true)
        void onRefresh().finally(() => setBusy(false))
      }}
      title={busy ? S.checkingAgain : S.checkAgain}
      type="button"
    >
      <svg aria-hidden="true" className="hd-ui" viewBox="0 0 16 16"><path d="M13.2 8a5.2 5.2 0 1 1-1.5-3.7" /><path d="M12.2 1.9v2.7H9.5" /></svg>
    </button>
  )
}

export function Notice({ children, tone }: { children: ReactNode; tone?: 'bad' | 'quiet' }) {
  return <p className={`hd-notice${tone ? ` hd-notice--${tone}` : ''}`}>{children}</p>
}
