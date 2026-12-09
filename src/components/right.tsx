/** Right column: TODO, urgent mail, and any section the design has no place for. */
import { type FormEvent, useState } from 'react'

import { Monogram } from '../icons'
import { dueText, type Section, statusKey, type Todo, whenText } from '../model'
import { S } from '../i18n'
import { parseTime } from '../util'
import { Notice, PriorityBars, Sec } from './common'


export function PrioritySeg({ name, value, onChange }: { name: string; value: number | null; onChange: (p: number | null) => void }) {
  return (
    <div aria-label={S.priority} className="hd-priseg" role="radiogroup">
      {[1, 2, 3].map(p => (
        <label key={p}>
          <input checked={p === value} name={name} onChange={() => onChange(p)} onClick={() => p === value && onChange(null)} type="radio" value={p} />
          <PriorityBars className={`p${p}`} level={p} />
          {S.pri[p]}
        </label>
      ))}
    </div>
  )
}

export interface TodoApi {
  add: (title: string, extra?: { status?: string; priority?: number | null; due?: string | null }) => Promise<void>
  update: (id: string, changes: Partial<{ title: string; status: string; due: string | null; priority: number | null; project: string | null; archived: boolean; done: boolean }>) => Promise<void>
  /** Move the Notion page to its trash; the page offers 되돌리기 for a few seconds. */
  remove: (id: string, title: string) => Promise<void>
}

/** Open tasks worth seeing now: overdue or due today, and everything in progress. */
export function focusTasks(items: Todo[], now: Date): Todo[] {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return items
    .filter(t => !t.done && ((parseTime(t.due) && parseTime(t.due)! < end) || t.status === 'In progress'))
    .sort((a, b) => (parseTime(a.due)?.getTime() ?? Infinity) - (parseTime(b.due)?.getTime() ?? Infinity) || (a.priority ?? 4) - (b.priority ?? 4))
}

/** 할 일 (right panel): a compact list of what is due or running; the board holds the rest. */
export function TodoList({ connected, notice, items, now, api, error, onOpenBoard }: {
  connected: boolean
  notice?: string | null
  items: Todo[]
  now: Date
  api: TodoApi
  error?: string | null
  onOpenBoard: () => void
}) {
  const [text, setText] = useState('')
  const boardLink = <button className="hd-link" onClick={onOpenBoard} type="button">{S.openBoard}</button>
  if (!connected || error) {
    return (
      <Sec className="hd-todo" id="todo" meta={<><span className="hd-badge">{connected ? S.error : S.notConnected}</span>{boardLink}</>} title={S.tasksTitle}>
        <p className="hd-todo__empty">{error ?? notice ?? S.notionNotConnected}</p>
      </Sec>
    )
  }
  const shown = focusTasks(items, now)
  const open = items.filter(t => !t.done).length
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const title = text.trim()
    if (!title) return
    setText('')
    void api.add(title, { status: 'Inbox' })
  }
  return (
    <Sec className="hd-todo" id="todo" meta={<><b>{`${shown.length}/${open}`}</b>{S.focusNow}{boardLink}</>} title={S.tasksTitle}>
      <form className={`hd-todo__add${text ? ' has-text' : ''}`} onSubmit={submit}>
        <div className="hd-todo__addrow">
          <span aria-hidden="true" className="hd-todo__plus">+</span>
          <input aria-label={S.newTask} autoComplete="off" onChange={e => setText(e.target.value)} placeholder={S.addTask} type="text" value={text} />
          <span aria-hidden="true" className="hd-kbd">Enter</span>
        </div>
      </form>
      {shown.length ? (
        <ul>
          {shown.map(t => {
            const d = parseTime(t.due)
            const dt = d ? dueText(d, t.done, now, t.due_has_time) : null
            return (
              <li className="hd-todo__item" key={t.id}>
                <button aria-checked={false} aria-label={S.markDone(t.title)} className="hd-check" onClick={() => void api.update(t.id, { done: true })} role="checkbox" type="button">
                  <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} viewBox="0 0 10 10"><path d="M2 5.2 4.2 7.4 8 2.8" /></svg>
                </button>
                <button className="hd-todo__text" onClick={onOpenBoard} title={S.openOnBoard(t.status)} type="button">
                  <i aria-label={t.status} className={`hd-st hd-st--${statusKey(t.status)}`} role="img" />{t.title}
                </button>
                {dt ? <span className={`hd-todo__due ${dt.cls}`}>{dt.text}</span> : <span className="hd-todo__due">{t.status === 'In progress' ? S.inProgress : ''}</span>}
                <span className={`hd-pri hd-pri--${t.priority ?? 0}`} title={S.priorityOf(t.priority ? S.pri[t.priority]! : S.none)}><PriorityBars level={t.priority} /></span>
                <span />
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="hd-todo__empty">{S.nothingDue}</p>
      )}
    </Sec>
  )
}

export function MailList({ section, now }: { section?: Section; now: Date }) {
  const items = section?.items ?? []
  const none = items.length === 1 && !items[0]!.detail && /없음$/.test(items[0]!.title)
  return (
    <Sec className="hd-mail" id="mail" meta={<b>{S.mailCount(none ? 0 : section?.total ?? items.length)}</b>} title={section?.title ?? S.mailTitle}>
      {none || !items.length ? (
        <p className="hd-note hd-empty">{items[0]?.title ?? S.noMail}</p>
      ) : (
        <ul>
          {items.map((it, i) => {
            const t = parseTime(it.time)
            return (
              <li className="hd-row" key={i}>
                <Monogram name={it.detail || it.title} />
                <div className="hd-row__main">
                  <div className="hd-row__title" title={it.title}>{it.title}</div>
                  {it.detail ? <div className="hd-row__detail">{it.detail}</div> : null}
                </div>
                <time className="hd-row__time">{t ? whenText(t, now) : ''}</time>
              </li>
            )
          })}
        </ul>
      )}
      {section?.note ? <p className="hd-note hd-foot">{section.note}</p> : null}
      {section?.error ? <Notice tone="bad">{section.error}</Notice> : null}
    </Sec>
  )
}

/** A Today section the design has no dedicated place for (a new one in sources.yaml). */
export function GenericSection({ section, now }: { section: Section; now: Date }) {
  return (
    <Sec id={section.id} meta={section.total ? <b>{section.total}</b> : null} title={section.title}>
      <ul>
        {section.items.map((it, i) => {
          const t = parseTime(it.time)
          return (
            <li className="hd-row hd-row--generic" key={i}>
              <div className="hd-row__main">
                <div className="hd-row__title" title={it.title}>
                  {it.title} {it.badge ? <span className={`hd-badge${it.tone === 'bad' ? ' hd-badge--bad' : ''}`}>{it.badge}</span> : null}
                </div>
                {it.detail ? <div className="hd-row__detail">{it.detail}</div> : null}
              </div>
              <time className="hd-row__time">{t ? `${it.time_label ? `${it.time_label} ` : ''}${whenText(t, now)}` : ''}</time>
            </li>
          )
        })}
      </ul>
      {section.note ? <p className="hd-note hd-foot">{section.note}</p> : null}
      {section.error ? <Notice tone="bad">{section.error}</Notice> : null}
    </Sec>
  )
}
