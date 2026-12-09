/** The deck under the graph: brain changes, paper-wiki migration, automatic jobs. */
import { type Mark } from '../graph/model'
import { Icon } from '../icons'
import { choreIcon, type Concepts, type Item, type Papers, type Section, whenText } from '../model'
import { S } from '../i18n'
import { parseTime } from '../util'
import { Meter, Notice, RefreshButton, Sec } from './common'

export const BRAIN_SLOT: Record<string, string> = {
  people: 'people', projects: 'projects', decisions: 'decisions', concepts: 'concepts', companies: 'papers'
}

export function BrainChanges({ section, now, onHover, onOpen }: {
  section?: Section
  now: Date
  onHover: (title: string | null) => void
  onOpen: (title: string) => void
}) {
  const items = section?.items ?? []
  return (
    <Sec className="hd-brain" id="brain" meta={section?.note ?? S.hoverToShow} title={section?.title ?? S.brainTitle}>
      <ul className="hd-deck__list">
        {items.map((it, i) => {
          const t = parseTime(it.time)
          const kind = it.badge ?? ''
          return (
            <li
              className="hd-row"
              key={i}
              onBlur={() => onHover(null)}
              onClick={() => onOpen(it.title)}
              onFocus={() => onHover(it.title)}
              onKeyDown={e => e.key === 'Enter' && onOpen(it.title)}
              onPointerEnter={() => onHover(it.title)}
              onPointerLeave={() => onHover(null)}
              style={{ '--gc': `var(--hd-g-${BRAIN_SLOT[kind] ?? 'concepts'})` } as React.CSSProperties}
              tabIndex={0}
              title={it.detail || it.title}
            >
              <i />
              <div className="hd-row__title">
                <span>{it.title}</span>
                <span>{S.kind[kind] ?? kind}</span>
              </div>
              <time className="hd-row__time">{t ? whenText(t, now) : ''}</time>
            </li>
          )
        })}
      </ul>
      {section?.error ? <Notice tone="bad">{section.error}</Notice> : null}
    </Sec>
  )
}

export function PapersMeter({ p, section, now, onOpen, onRefresh, mark, onMark }: {
  p: Papers | null; section?: Section; now: Date; onOpen?: (id: string) => void; onRefresh?: () => Promise<unknown>
  mark?: Mark; onMark?: (m: Mark) => void
}) {
  const title = section?.title ?? S.papersTitle
  const again = onRefresh ? <RefreshButton label={title} onRefresh={onRefresh} /> : null
  if (!p) {
    return (
      <Sec className="hd-papers" id="papers" meta={again} title={title}>
        <p className="hd-note">{section?.note ?? section?.error ?? S.papersUnreadable}</p>
      </Sec>
    )
  }
  const parts: [string, number, string][] = [
    [S.papersDone, p.done, 'var(--hd-text)'],
    [S.papersClaimed, p.claimed, 'var(--hd-accent)'],
    [S.papersFailed, p.failed, 'var(--hd-bad)'],
    [S.papersPending, p.pending, 'var(--hd-tick)']
  ]
  return (
    <Sec className="hd-papers" id="papers" meta={<>{p.onDemand ? S.onDemand(p.onDemand) : null}{again}</>} title={title}>
      <div className="hd-papers__big">
        <div>
          <b>{p.done}</b>
          <span>{S.papersOfGoal(p.goal)}</span>
        </div>
        <em>{p.goal ? ((p.done / p.goal) * 100).toFixed(0) : 0}%</em>
      </div>
      <Meter
        label={S.papersMeter(p.done, p.goal, p.read)}
        max={p.goal || 1}
        over={{ value: p.read, color: 'var(--hd-ok)' }}
        plain
        segs={parts.slice(0, 3).map(([, value, color]) => ({ value, color }))}
      />
      <div className="hd-key">
        {parts.map(([name, value, color]) => (
          <span key={name}>
            <i style={{ '--kc': color } as React.CSSProperties} />
            {`${name} ${value}`}
          </span>
        ))}
        <MarkLabel id="read-done" mark={mark} onMark={onMark} title={S.readDoneTitle}>
          <i className="hd-key__over" style={{ '--kc': 'var(--hd-ok)' } as React.CSSProperties} />
          {S.readOfDone(p.read, p.done ? Math.round((p.read / p.done) * 100) : 0)}
        </MarkLabel>
      </div>
      <RecentNotes items={p.recent} now={now} onOpen={onOpen} />
    </Sec>
  )
}

/** Recently touched wiki notes under a gauge; a name with a note id opens that note in the reader. */
function RecentNotes({ items, now, onOpen }: { items: Item[]; now: Date; onOpen?: (id: string) => void }) {
  if (!items.length) return null
  return (
    <ul className="hd-deck__list hd-papers__recent">
      {items.map((it, i) => {
        const t = parseTime(it.time)
        return (
          <li className="hd-row" key={i} title={it.detail ?? it.title}>
            {it.note && onOpen ? (
              <button className="hd-row__title hd-papers__open" onClick={() => onOpen(it.note!)} title={S.openNote(it.title)} type="button">{it.title}</button>
            ) : (
              <div className="hd-row__title">{it.title}</div>
            )}
            {it.badge ? <span className={`hd-badge${it.tone === 'bad' ? ' hd-badge--bad' : ''}`}>{it.badge}</span> : <span />}
            <time className="hd-row__time">{t ? whenText(t, now) : ''}</time>
          </li>
        )
      })}
    </ul>
  )
}

/** How many concept notes (or, with id="books", book notes) the user has checked (Verified: ✅ Done; ▶️ In progress
 *  counted apart), per folder, and the latest changed ones. */
export function ConceptsMeter({ c, section, now, onOpen, onRefresh, id = 'concepts', noun = S.conceptNoun, unit = S.unitNotes, mark, onMark }: {
  c: Concepts | null; section?: Section; now: Date; onOpen?: (id: string) => void; onRefresh?: () => Promise<unknown>
  id?: string; noun?: string; unit?: string; mark?: Mark; onMark?: (m: Mark) => void
}) {
  const title = section?.title ?? S.reviewTitle(noun)
  const again = onRefresh ? <RefreshButton label={title} onRefresh={onRefresh} /> : null
  if (!c) {
    return (
      <Sec className="hd-papers hd-concepts" id={id} meta={again} title={title}>
        <p className="hd-note">{section?.note ?? section?.error ?? S.reviewUnreadable}</p>
      </Sec>
    )
  }
  return (
    <Sec className="hd-papers hd-concepts" id={id} meta={<>{c.doing ? <MarkLabel id="ver-doing" mark={mark} onMark={onMark} title={S.verDoingTitle}>{S.reviewing(c.doing)}</MarkLabel> : 'Verified'}{again}</>} title={title}>
      <div className="hd-papers__big">
        <MarkLabel id="ver-done" mark={mark} onMark={onMark} title={S.verDoneTitle}>
          <b>{c.done}</b>
          <span>/ {c.total}{unit}</span>
        </MarkLabel>
        <em>{c.total ? ((c.done / c.total) * 100).toFixed(0) : 0}%</em>
      </div>
      <Meter
        label={S.reviewMeter(noun, c.total, c.done, c.doing, unit)}
        max={c.total || 1}
        plain
        segs={[{ value: c.done, color: 'var(--hd-ok)' }, { value: c.doing, color: 'var(--hd-accent)' }]}
      />
      <div className="hd-key">
        {c.domains.map(d => (
          <span key={d.name} title={S.domainReviewed(d.name, d.total, d.done, unit)}>
            <i style={{ '--kc': d.done && d.done === d.total ? 'var(--hd-ok)' : 'var(--hd-tick)' } as React.CSSProperties} />
            {`${d.name} ${d.done}/${d.total}`}
          </span>
        ))}
      </div>
      <RecentNotes items={c.recent} now={now} onOpen={onOpen} />
    </Sec>
  )
}

export function Chores({ section }: { section?: Section }) {
  const items = [...(section?.items ?? [])].sort((a, b) => (parseTime(b.time)?.getTime() ?? 0) - (parseTime(a.time)?.getTime() ?? 0))
  const bad = items.filter(i => i.tone === 'bad')
  return (
    <Sec
      className="hd-chores"
      id="chores"
      meta={<>{bad.length ? <b style={{ color: 'var(--hd-bad)' }}>{S.failedCount(bad.length)}</b> : <b>{S.allOk}</b>}{S.itemCount(items.length)}</>}
      title={section?.title ?? S.choresTitle}
    >
      <ul className="hd-deck__list">
        {items.map((it, i) => {
          const t = parseTime(it.time)
          return (
            <li className="hd-row" key={i} title={it.detail}>
              <Icon name={choreIcon(it.title)} />
              <div className="hd-row__title">{it.title}</div>
              {it.badge ? <span className="hd-badge hd-badge--bad" title={it.detail}>{it.badge}</span> : <span className="is-okmark">{it.tone === 'muted' ? S.noRecord : S.ok}</span>}
              <time className="hd-row__time">{t ? whenText(t, new Date()) : ''}</time>
            </li>
          )
        })}
      </ul>
      {section?.error ? <Notice tone="bad">{section.error}</Notice> : null}
    </Sec>
  )
}

/** A status label in the deck. With onMark it is a button that lights those notes up in the wiki graph
 *  (pressed again, it lets go); without it, plain text. */
function MarkLabel({ id, mark, onMark, title, children }: { id: Exclude<Mark, null>; mark?: Mark; onMark?: (m: Mark) => void; title: string; children: React.ReactNode }) {
  if (!onMark) return <span title={title}>{children}</span>
  return (
    <button aria-pressed={mark === id} className="hd-marklabel" onClick={() => onMark(mark === id ? null : id)} title={title} type="button">
      {children}
    </button>
  )
}
