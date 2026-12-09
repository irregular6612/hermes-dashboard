/** An Obsidian base (.base) in the reader: its table views, evaluated by the backend (/base). Read-only.
 *  A note's name opens that note in place; [[links]] inside cells are followed the same way. */
import { useCallback, useEffect, useState } from 'react'

import { rt } from '../runtime'
import { errInfo } from '../util'
import { S } from '../i18n'
import { LinkText, type NoteRef, useReaderKeys } from './reader'

type Cell = string | number | string[] | null

interface BaseData {
  name: string
  error: string | null
  views: {
    name: string
    columns: { key: string; label: string }[]
    rows: { id: string; name: string; cells: Cell[] }[]
    total: number
  }[]
}

export function BaseView({ note, onClose, onFollow, onBack }: {
  note: NoteRef
  onClose: () => void
  onFollow: (target: string) => void
  onBack?: () => void
}) {
  const [data, setData] = useState<BaseData | null>(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState(0)
  useReaderKeys(onClose, onBack, false)

  const load = useCallback(async () => {
    setError('')
    try {
      setData(await rt.rest<BaseData>(`/base?name=${encodeURIComponent(note.id)}`))
    } catch (e) {
      setError(errInfo(e).message)
    }
  }, [note.id])
  useEffect(() => void load(), [load])

  const v = data?.views[Math.min(tab, (data?.views.length ?? 1) - 1)]
  const title = (data?.name ?? note.id.split('/').pop() ?? note.id).replace(/\.base$/i, '')

  return (
    <aside aria-label={S.baseTable} className="hd-reader hd-basev" style={{ '--gc': 'var(--hd-g-concepts)' } as React.CSSProperties}>
      <header className="hd-reader__head">
        {onBack ? (
          <button aria-label={S.back} className="hd-iconbtn" onClick={onBack} title={S.backTitle} type="button">
            <svg className="hd-ui" viewBox="0 0 16 16"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
          </button>
        ) : null}
        <span className="hd-focus__kind"><i />base</span>
        <h2 title={data?.name ?? note.id}>{title}</h2>
        {v ? <span className="hd-basev__count">{v.total > v.rows.length ? S.rowsOf(v.rows.length, v.total) : S.rows(v.total)}</span> : null}
        <button aria-label={S.close} className="hd-iconbtn" onClick={onClose} title={S.closeTitle} type="button">
          <svg className="hd-ui" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" /></svg>
        </button>
      </header>

      {data && data.views.length > 1 ? (
        <div className="hd-basev__tabs" role="tablist">
          {data.views.map((x, i) => (
            <button aria-selected={i === tab} className="hd-basev__tab" key={i} onClick={() => setTab(i)} role="tab" type="button">{x.name}</button>
          ))}
        </div>
      ) : null}

      <div className="hd-basev__body">
        {error || data?.error ? <p className="hd-notice hd-notice--bad">{error || data?.error}</p> : null}
        {!data && !error ? <p className="hd-note">{S.loading}</p> : null}
        {v && !v.rows.length ? <p className="hd-note">{S.baseEmpty}</p> : null}
        {v && v.rows.length ? (
          <table className="hd-basev__table">
            <thead>
              <tr>{v.columns.map(c => <th key={c.key} title={c.key}>{c.label}</th>)}</tr>
            </thead>
            <tbody>
              {v.rows.map(r => (
                <tr key={r.id}>
                  {v.columns.map((c, i) => (
                    <td key={c.key}>
                      {c.key === 'file.name' || c.key === 'file.basename' ? (
                        <button className="hd-wikilink" onClick={() => onFollow(r.id)} title={r.id} type="button">{r.name}</button>
                      ) : (
                        <CellView onFollow={onFollow} value={r.cells[i] ?? null} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    </aside>
  )
}

function CellView({ value, onFollow }: { value: Cell; onFollow: (target: string) => void }) {
  if (value === null || value === '' || (Array.isArray(value) && !value.length)) return <span className="hd-dim">—</span>
  if (Array.isArray(value)) {
    return (
      <span className="hd-fm__chips">
        {value.map((x, i) => <span className="hd-badge" key={i}><LinkText onFollow={onFollow} text={x} /></span>)}
      </span>
    )
  }
  return <LinkText onFollow={onFollow} text={String(value)} />
}
