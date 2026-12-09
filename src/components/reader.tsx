/** Note reader over the graph: the rendered page, its frontmatter (속성) and an editor for both.
 *  Saves are safe: wiki/media notes by file hash, brain pages by gbrain revision. Body and frontmatter edits
 *  are composed into one text and written once. */
import { Streamdown } from '@hermes/plugin-sdk'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { MACHINE_KEYS, rawKeys, replaceBody, replaceFm, splitFm } from '../frontmatter'
import { linkAction, toSafeMarkdown } from '../markdown'
import { rt } from '../runtime'
import { errInfo } from '../util'
import { S } from '../i18n'

export interface NoteRef {
  view: 'brain' | 'wiki'
  id: string
  slot: string
  /** For remembering the 속성 toggle per kind; media notes open in the wiki view. */
  kind?: 'brain' | 'wiki' | 'media' | 'base'
}

export interface FmView {
  present: boolean
  raw: string
  entries: { key: string; value: string | string[] }[]
  error: string | null
}

interface NoteData {
  title: string
  text: string
  hash?: string
  label: string
  fm: FmView
}

interface EditSession {
  text: string
  base: string
}

/** Esc closes; ⌘[, Alt+← and the mouse back button go back, like a browser. Off while *blocked* (editing). */
export function useReaderKeys(onClose: () => void, onBack: (() => void) | undefined, blocked: boolean) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (blocked) return
      if (e.key === 'Escape') onClose()
      else if (onBack && ((e.metaKey && e.key === '[') || (e.altKey && e.key === 'ArrowLeft'))) {
        e.preventDefault()
        onBack()
      }
    }
    const onMouse = (e: MouseEvent) => {
      if (e.button === 3 && onBack && !blocked) {
        e.preventDefault()
        onBack()
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mouseup', onMouse)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mouseup', onMouse)
    }
  }, [blocked, onClose, onBack])
}

/** Text with Obsidian [[target|label]] links made clickable (property values, base table cells). */
export function LinkText({ text, onFollow }: { text: string; onFollow?: (target: string) => void }) {
  if (!onFollow || !text.includes('[[')) return <>{text}</>
  return (
    <>
      {text.split(/(!?\[\[[^\]\n]+\]\])/).map((part, i) => {
        const m = /^!?\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]$/.exec(part)
        if (!m) return part
        const target = m[1]!.trim()
        return (
          <button className="hd-wikilink" key={i} onClick={() => onFollow(target)} title={target} type="button">
            {(m[2] ?? target.split('/').pop()!).trim()}
          </button>
        )
      })}
    </>
  )
}

/** The 속성 list (read view). */
export function FmList({ fm, onFollow }: { fm: FmView; onFollow?: (target: string) => void }) {
  if (fm.error) return <p className="hd-notice hd-notice--bad">{fm.error}</p>
  return (
    <dl className="hd-fm__list">
      {fm.entries.map(e => (
        <div className="hd-fm__row" key={e.key}>
          <dt>{e.key}</dt>
          <dd>
            {Array.isArray(e.value) ? (
              e.value.length ? <span className="hd-fm__chips">{e.value.map((v, i) => <span className="hd-badge" key={i}><LinkText onFollow={onFollow} text={v} /></span>)}</span> : <span className="hd-dim">—</span>
            ) : e.value === '' ? <span className="hd-dim">—</span> : <LinkText onFollow={onFollow} text={e.value} />}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Links in the note body always render as plain <a href> (the host's Streamdown otherwise turns them into
 *  buttons behind an "open external link?" dialog), so the body's click handler can route them. */
const MD_COMPONENTS = { a: ({ href, children }: { href?: string; children?: React.ReactNode }) => <a href={href}>{children}</a> }

/** The brain's people pages: while a people password is set they open only with its token (see PeopleLock). */
export const isLocked = (note: { view: string; id: string }) => note.view === 'brain' && note.id.startsWith('people/')

export function Reader({ note, onClose, onFollow, onBack, unlock }: {
  note: NoteRef
  onClose: () => void
  onFollow: (target: string) => void
  /** Present when there is a previous note to go back to. */
  onBack?: () => void
  /** The token that opens the locked brain people pages, while they are unlocked. */
  unlock?: string | null
}) {
  const kind = note.kind ?? note.view
  const [data, setData] = useState<NoteData | null>(null)
  const [error, setError] = useState('')
  const [session, setSession] = useState<EditSession | null>(null)
  const [draftBody, setDraftBody] = useState<string | null>(null)
  const [draftFm, setDraftFm] = useState<string | null>(null)
  const [fmError, setFmError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')
  const [fmOpen, setFmOpenState] = useState<boolean>(() => !!rt.storage.get<Record<string, boolean>>('fmOpen', {})[kind])
  const setFmOpen = (open: boolean) => {
    setFmOpenState(open)
    rt.storage.set('fmOpen', { ...rt.storage.get<Record<string, boolean>>('fmOpen', {}), [kind]: open })
  }

  const load = useCallback(async () => {
    setError('')
    try {
      // A locked page is read with POST so the token never goes in a URL.
      setData(isLocked(note)
        ? await rt.rest<NoteData>('/note/read', { method: 'POST', body: { view: note.view, id: note.id, token: unlock } })
        : await rt.rest<NoteData>(`/note?view=${note.view}&id=${encodeURIComponent(note.id)}`))
    } catch (e) {
      if (isLocked(note)) setData(null) // locked again while open: take the page off the screen
      setError(errInfo(e).message)
    }
  }, [note, unlock])

  const reset = () => {
    setSession(null)
    setDraftBody(null)
    setDraftFm(null)
    setFmError('')
    setConflict(false)
  }

  useEffect(() => {
    setData(null)
    reset()
    setSaved('')
    void load()
  }, [load])

  const editing = draftBody !== null || draftFm !== null
  useReaderKeys(onClose, onBack, editing)

  /** Start (or reuse) an edit session: the text the save is checked against. */
  const begin = async (): Promise<EditSession | null> => {
    if (session) return session
    setBusy(true)
    setError('')
    try {
      const r = await rt.rest<{ text: string; base: string; fm: FmView }>('/note/edit', { method: 'POST', body: { view: note.view, id: note.id, token: unlock } })
      const s = { text: r.text, base: r.base }
      setSession(s)
      return s
    } catch (e) {
      setError(errInfo(e).message)
      return null
    } finally {
      setBusy(false)
    }
  }

  const editBody = async () => {
    const s = await begin()
    if (s) setDraftBody(splitFm(s.text).body)
  }
  const editFm = async () => {
    const s = await begin()
    if (!s) return
    setFmOpen(true)
    setDraftFm(splitFm(s.text).inner)
  }

  /** The one text to write: the session text with the edited frontmatter and/or body swapped in. */
  const composed = useMemo(() => {
    if (!session) return null
    let t = session.text
    if (draftFm !== null && (splitFm(t).present || draftFm.trim())) t = replaceFm(t, draftFm)
    if (draftBody !== null) t = replaceBody(t, draftBody)
    return t
  }, [session, draftBody, draftFm])
  const dirty = composed !== null && session !== null && composed !== session.text

  const save = async (overwrite = false) => {
    if (!session || composed === null) return
    setBusy(true)
    setError('')
    setFmError('')
    try {
      const r = await rt.rest<{ saved: boolean }>('/note/save', {
        method: 'POST',
        body: { view: note.view, id: note.id, text: composed, base: session.base, base_text: session.text, overwrite, token: unlock }
      })
      reset()
      if (note.view === 'brain') {
        // gbrain re-serializes frontmatter: show what it stored, not what was typed
        const back = await rt.rest<{ text: string; fm: FmView }>('/note/edit', { method: 'POST', body: { view: note.view, id: note.id, token: unlock } })
        setData(d => (d ? { ...d, text: back.text, fm: back.fm } : d))
        setSaved(r.saved ? S.savedGbrain : S.noChanges)
      } else {
        await load()
        setSaved(r.saved ? S.saved : S.noChanges)
      }
    } catch (e) {
      const info = errInfo(e)
      if (info.code === 'conflict') setConflict(true)
      else if (info.code === 'bad_frontmatter') {
        setFmOpen(true)
        setFmError(info.message)
      } else setError(info.message)
    } finally {
      setBusy(false)
    }
  }

  const md = useMemo(() => (data ? toSafeMarkdown(data.text) : ''), [data])
  const fm = data?.fm
  const warnKeys = kind !== 'brain' && draftFm !== null ? rawKeys(draftFm).filter(k => MACHINE_KEYS.includes(k)) : []

  return (
    <aside aria-label={S.readNote} className="hd-reader" style={{ '--gc': `var(--hd-g-${note.slot})` } as React.CSSProperties}>
      <header className="hd-reader__head">
        {onBack ? (
          <button aria-label={S.back} className="hd-iconbtn" disabled={editing} onClick={onBack} title={S.backTitle} type="button">
            <svg className="hd-ui" viewBox="0 0 16 16"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
          </button>
        ) : null}
        <span className="hd-focus__kind"><i />{kind === 'media' ? S.media : data?.label ?? (note.view === 'brain' ? 'brain' : S.wiki)}</span>
        <h2 title={note.id}>{data?.title ?? note.id.split('/').pop()}</h2>
        {editing ? (
          <>
            <button className="hd-btn hd-btn--quiet" disabled={busy} onClick={reset} type="button">{S.cancel}</button>
            <button className="hd-btn" disabled={busy || !dirty} onClick={() => void save()} type="button">{S.save}</button>
          </>
        ) : (
          <button className="hd-btn hd-btn--quiet" disabled={busy || !data} onClick={() => void editBody()} type="button">{S.edit}</button>
        )}
        <button aria-label={S.close} className="hd-iconbtn" onClick={onClose} title={S.closeTitle} type="button">
          <svg className="hd-ui" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" /></svg>
        </button>
      </header>

      {data ? (
        <section className="hd-fm">
          <div className="hd-fm__head">
            <button aria-expanded={fmOpen} className="hd-fm__toggle" onClick={() => setFmOpen(!fmOpen)} type="button">
              <svg aria-hidden="true" className="hd-ui hd-fm__chev" viewBox="0 0 10 10"><path d="M2.5 3.8 5 6.3l2.5-2.5" /></svg>
              {fm?.present ? S.properties(fm.entries.length) : S.noProperties}
            </button>
            {fmOpen && draftFm === null ? (
              <button className="hd-link" disabled={busy} onClick={() => void editFm()} type="button">{fm?.present ? S.edit : S.add}</button>
            ) : null}
          </div>
          {fmOpen ? (
            draftFm !== null ? (
              <div className="hd-fm__edit">
                <textarea aria-label={S.editYaml} className="hd-fm__yaml" onChange={e => { setDraftFm(e.target.value); setFmError('') }} spellCheck={false} value={draftFm} />
                {fmError ? <p className="hd-notice hd-notice--bad" role="alert">{fmError}</p> : null}
                {warnKeys.length ? <p className="hd-fm__warn">{S.managedKeys(warnKeys.join(', '))}</p> : null}
                {note.view === 'brain' ? <p className="hd-note">{S.gbrainReformat}</p> : null}
                <p className="hd-note">{S.yamlHelp}</p>
              </div>
            ) : fm?.present ? <FmList fm={fm} onFollow={onFollow} /> : <p className="hd-note">{S.noPropertiesHelp}</p>
          ) : null}
        </section>
      ) : null}

      {conflict ? (
        <div className="hd-reader__conflict" role="alert">
          <span>{S.changedElsewhere}</span>
          <button className="hd-btn hd-btn--quiet" onClick={() => { reset(); void load() }} type="button">{S.reload}</button>
          <button className="hd-btn" onClick={() => void save(true)} type="button">{S.overwrite}</button>
        </div>
      ) : null}
      {error ? <p className="hd-notice hd-notice--bad">{error}</p> : null}
      {saved && !editing ? <p className="hd-notice hd-notice--quiet">{saved}</p> : null}
      {draftBody !== null ? (
        <textarea aria-label={S.editBodyLabel} className="hd-reader__edit" onChange={e => setDraftBody(e.target.value)} spellCheck={false} value={draftBody} />
      ) : (
        <div
          className="hd-reader__body"
          onClick={e => {
            const a = (e.target as HTMLElement).closest('a')
            if (!a) return
            e.preventDefault()
            const act = linkAction(a.getAttribute('href') ?? '')
            if (act.kind === 'note') onFollow(act.target)
            else if (act.kind === 'external') rt.openExternal(act.url)
          }}
        >
          {data ? <Streamdown components={MD_COMPONENTS}>{md}</Streamdown> : !error ? <p className="hd-note">{S.loading}</p> : null}
        </div>
      )}
    </aside>
  )
}
