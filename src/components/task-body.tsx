/** The body of a Notion task page: rendered blocks, and a text editor for the simple block types.
 *  Read-only blocks (images, callouts, toggles, blocks with children, …) stay as placeholder lines. */
import { useCallback, useEffect, useState } from 'react'

import { rt } from '../runtime'
import { errInfo } from '../util'
import { S } from '../i18n'

export interface BodyBlock {
  id: string
  type: string
  text: string
  checked?: boolean
  language?: string | null
  icon?: string | null
  label?: string
  children?: BodyBlock[]
}

export interface BodyApi {
  id: string
  blocks: BodyBlock[]
  text: string
  editable: boolean
  only_unsupported: boolean
  changes?: { updated: number; inserted: number; deleted: number }
  top_moved?: boolean
}

/** Consecutive list items of one kind become one list. */
export function groupBlocks(blocks: BodyBlock[]): (BodyBlock | { list: 'ul' | 'ol'; items: BodyBlock[] })[] {
  const out: (BodyBlock | { list: 'ul' | 'ol'; items: BodyBlock[] })[] = []
  for (const b of blocks) {
    const kind = b.type === 'bulleted_list_item' ? 'ul' : b.type === 'numbered_list_item' ? 'ol' : null
    const last = out[out.length - 1]
    if (kind && last && 'list' in last && last.list === kind) last.items.push(b)
    else if (kind) out.push({ list: kind, items: [b] })
    else out.push(b)
  }
  return out
}

function Block({ b }: { b: BodyBlock }) {
  const kids = b.children?.length ? <div className="hd-tbody__kids"><Blocks blocks={b.children} /></div> : null
  switch (b.type) {
    case 'heading_1': return <h3 className="hd-tbody__h1">{b.text}</h3>
    case 'heading_2': return <h4 className="hd-tbody__h2">{b.text}</h4>
    case 'heading_3': return <h5 className="hd-tbody__h3">{b.text}</h5>
    case 'to_do': return <p className={`hd-tbody__todo${b.checked ? ' is-done' : ''}`}><span aria-hidden="true">{b.checked ? '☑' : '☐'}</span>{b.text}{kids}</p>
    case 'quote': return <blockquote>{b.text}{kids}</blockquote>
    case 'code': return <pre className="hd-tbody__code" title={b.language ?? undefined}>{b.text}</pre>
    case 'divider': return <hr />
    case 'callout': return <div className="hd-tbody__callout"><span aria-hidden="true">{b.icon ?? '💡'}</span><div>{b.text}{kids}</div></div>
    case 'toggle': return <details className="hd-tbody__toggle"><summary>{b.text}</summary>{kids}</details>
    case 'unsupported': return <p className="hd-tbody__ro">{S.unsupportedBlock(b.label ?? '')}</p>
    default: return <p>{b.text || ' '}{kids}</p>
  }
}

function Blocks({ blocks }: { blocks: BodyBlock[] }) {
  return (
    <>
      {groupBlocks(blocks).map((g, i) =>
        'list' in g ? (
          g.list === 'ul' ? <ul key={i}>{g.items.map(b => <li key={b.id}>{b.text}{b.children?.length ? <Blocks blocks={b.children} /> : null}</li>)}</ul>
            : <ol key={i}>{g.items.map(b => <li key={b.id}>{b.text}{b.children?.length ? <Blocks blocks={b.children} /> : null}</li>)}</ol>
        ) : <Block b={g} key={g.id} />
      )}
    </>
  )
}

export function TaskBody({ taskId, pageUrl }: { taskId: string; pageUrl?: string | null }) {
  const [body, setBody] = useState<BodyApi | null>(null)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [conflict, setConflict] = useState(false)

  const load = useCallback(async () => {
    setError('')
    try {
      setBody(await rt.rest<BodyApi>(`/todos/${encodeURIComponent(taskId)}/body`))
    } catch (e) {
      setError(errInfo(e).message)
    }
  }, [taskId])

  useEffect(() => {
    setBody(null)
    setDraft(null)
    void load()
  }, [load])

  const save = async () => {
    if (draft == null || !body) return
    setBusy(true)
    setError('')
    try {
      const r = await rt.rest<BodyApi>(`/todos/${encodeURIComponent(taskId)}/body`, { method: 'PUT', body: { base: body.text, text: draft } })
      setBody(r)
      setDraft(null)
      setConflict(false)
      const c = r.changes
      setNote(c ? S.bodySaved(c.updated, c.inserted, c.deleted, !!r.top_moved) : S.saved)
    } catch (e) {
      const info = errInfo(e)
      if (info.code === 'conflict') setConflict(true)
      else setError(info.message)
    } finally {
      setBusy(false)
    }
  }

  const link = pageUrl ? (
    <a className="hd-link" href={pageUrl} onClick={e => { e.preventDefault(); rt.openExternal(pageUrl) }}>{S.openInNotion}</a>
  ) : null

  return (
    <section aria-label={S.body} className="hd-tbody">
      <header className="hd-tbody__head">
        <span>{S.body}</span>
        {body && draft == null && body.editable ? <button className="hd-btn hd-btn--quiet" onClick={() => { setDraft(body.text); setNote('') }} type="button">{S.editBody}</button> : null}
        {draft != null ? (
          <>
            <button className="hd-btn hd-btn--quiet" disabled={busy} onClick={() => { setDraft(null); setConflict(false) }} type="button">{S.cancel}</button>
            <button className="hd-btn" disabled={busy || draft === body?.text} onClick={() => void save()} type="button">{S.saveBody}</button>
          </>
        ) : null}
        {link}
      </header>
      {conflict ? (
        <div className="hd-reader__conflict" role="alert">
          <span>{S.bodyConflict}</span>
          <button className="hd-btn hd-btn--quiet" onClick={() => { setDraft(null); setConflict(false); void load() }} type="button">{S.reload}</button>
        </div>
      ) : null}
      {error ? <p className="hd-notice hd-notice--bad">{error}</p> : null}
      {note && draft == null ? <p className="hd-note">{note}</p> : null}
      {draft != null ? (
        <>
          <textarea aria-label={S.editBodyLabel} className="hd-tbody__edit" onChange={e => setDraft(e.target.value)} spellCheck={false} value={draft} />
          <p className="hd-note">{S.bodyHelp}</p>
        </>
      ) : !body ? (
        !error ? <p className="hd-note">{S.bodyLoading}</p> : null
      ) : body.blocks.length ? (
        <div className="hd-tbody__view">
          {body.only_unsupported ? <p className="hd-note">{S.onlyUnsupported} {link}</p> : null}
          <Blocks blocks={body.blocks} />
        </div>
      ) : (
        <p className="hd-note">{S.bodyEmpty}</p>
      )}
    </section>
  )
}
