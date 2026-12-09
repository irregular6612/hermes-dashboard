/** 보드: the Notion Tasks database as columns by Status. Dragging a card to another column sets its Status
 *  (optimistic; the page reverts and shows a toast on failure); dragging within a column only reorders here. */
import { type FormEvent, useMemo, useState } from 'react'

import { ViewSeg, type CenterView } from '../graph/view'
import { Monogram } from '../icons'
import { dueText, type Project, statusKey, type Todo, type TodosApi } from '../model'
import { rt } from '../runtime'
import { hm, pad2, parseTime } from '../util'
import { PriorityBars, Notice } from './common'
import { PrioritySeg, type TodoApi } from './right'
import { S } from '../i18n'
import { TaskBody } from './task-body'

const DONE = 'Completed'

/** "2026-12-01T14:00" (datetime-local, local time) → ISO with the local offset; date-only stays a date. */
export function toNotionDate(local: string, dateOnly: boolean): string | null {
  if (!local) return null
  if (dateOnly) return local.slice(0, 10)
  const d = new Date(local)
  if (Number.isNaN(d.getTime())) return null
  const off = -d.getTimezoneOffset()
  const sign = off >= 0 ? '+' : '-'
  return `${local.length === 16 ? `${local}:00` : local}${sign}${pad2(Math.floor(Math.abs(off) / 60))}:${pad2(Math.abs(off) % 60)}`
}

export function fromNotionDate(value: string | null): { local: string; dateOnly: boolean } {
  if (!value) return { local: '', dateOnly: false }
  if (value.length <= 10) return { local: `${value}T09:00`, dateOnly: true }
  const d = parseTime(value)
  if (!d) return { local: '', dateOnly: false }
  return { local: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${hm(d)}`, dateOnly: false }
}

/** Cards of one column in the local order (ids not in the order keep their place after the ordered ones). */
export function ordered(cards: Todo[], order: string[] | undefined): Todo[] {
  if (!order?.length) return cards
  const pos = new Map(order.map((id, i) => [id, i]))
  return [...cards].sort((a, b) => (pos.get(a.id) ?? 1e9) - (pos.get(b.id) ?? 1e9))
}

function Card({ t, project, now, onOpen, onDragStart, onMenu }: {
  t: Todo
  project?: Project
  now: Date
  onOpen: () => void
  onDragStart: (e: React.DragEvent) => void
  onMenu: (x: number, y: number) => void
}) {
  const d = parseTime(t.due)
  const due = d ? dueText(d, t.done, now, t.due_has_time) : null
  return (
    <li
      className={`hd-card hd-card--st hd-st-edge--${statusKey(t.status)}${t.done ? ' is-done' : ''}`}
      data-id={t.id}
      draggable
      onContextMenu={e => { e.preventDefault(); onMenu(e.clientX, e.clientY) }}
      onDragStart={onDragStart}
      onKeyDown={e => { if (e.key === 'Delete' || (e.shiftKey && e.key === 'F10')) { const r = e.currentTarget.getBoundingClientRect(); onMenu(r.left + 12, r.top + 12) } }}
    >
      <button className="hd-card__main" onClick={onOpen} type="button">
        <span className="hd-card__title">{t.title}</span>
        <span className="hd-card__meta">
          <span className={`hd-pri hd-pri--${t.priority ?? 0}`} title={S.priorityOf(t.priority ? S.pri[t.priority]! : S.none)}><PriorityBars level={t.priority} /></span>
          {due ? <span className={`hd-todo__due ${due.cls}`}>{due.text}</span> : null}
          {project ? (
            <span className="hd-chip" title={`${project.name}${project.area ? ` · ${project.area}` : ''}`}>
              <Monogram name={project.area || project.name} />
              <span>{project.name}</span>
            </span>
          ) : null}
        </span>
      </button>
    </li>
  )
}

/** Built-in confirm step for deleting a task (no window.confirm). */
function ConfirmDelete({ title, onYes, onNo }: { title: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="hd-confirm" role="alertdialog" aria-label={S.deleteConfirm}>
      <span>{S.deleteQuestion(title)}</span>
      <button className="hd-btn hd-btn--quiet" onClick={onNo} type="button">{S.cancel}</button>
      <button autoFocus className="hd-btn hd-btn--danger-solid" onClick={onYes} type="button">{S.delete}</button>
    </div>
  )
}

function EditCard({ t, projects, api, onClose }: { t: Todo; projects: Project[]; api: TodoApi; onClose: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const init = fromNotionDate(t.due)
  const [title, setTitle] = useState(t.title)
  const [pri, setPri] = useState<number | null>(t.priority)
  const [due, setDue] = useState(init.local)
  const [dateOnly, setDateOnly] = useState(init.dateOnly)
  const [project, setProject] = useState(t.project_ids?.[0] ?? '')
  const [archived, setArchived] = useState(false)
  const areas = useMemo(() => {
    const m = new Map<string, Project[]>()
    for (const p of projects) {
      const k = p.area || S.other
      m.set(k, [...(m.get(k) ?? []), p])
    }
    return [...m.entries()]
  }, [projects])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const changes: Parameters<TodoApi['update']>[1] = {}
    if (title.trim() && title.trim() !== t.title) changes.title = title.trim()
    if (pri !== t.priority) changes.priority = pri
    const nd = toNotionDate(due, dateOnly)
    if (nd !== toNotionDate(init.local, init.dateOnly)) changes.due = nd
    if ((project || null) !== (t.project_ids?.[0] ?? null)) changes.project = project || null
    if (archived) changes.archived = true
    onClose()
    if (Object.keys(changes).length) void api.update(t.id, changes)
  }
  return (
    <div className="hd-modal" onClick={e => e.target === e.currentTarget && onClose()} onKeyDown={e => e.key === 'Escape' && onClose()} role="presentation">
      <form aria-label={S.editTask} className="hd-modal__box hd-modal__box--wide hd-todo" onSubmit={submit} role="dialog">
        <div className="hd-modal__status"><i className={`hd-st hd-st--${statusKey(t.status)}`} />{t.status}</div>
        <input aria-label={S.title} autoFocus className="hd-input" onChange={e => setTitle(e.target.value)} value={title} />
        <div className="hd-modal__row"><span>{S.priority}</span><PrioritySeg name="boardpri" onChange={setPri} value={pri} /></div>
        <div className="hd-modal__row">
          <span>{S.due}</span>
          <input aria-label={S.due} onChange={e => setDue(e.target.value)} type="datetime-local" value={due} />
          <label className="hd-check-label"><input checked={dateOnly} onChange={e => setDateOnly(e.target.checked)} type="checkbox" />{S.dateOnly}</label>
          {due ? <button className="hd-btn hd-btn--quiet" onClick={() => setDue('')} type="button">{S.clear}</button> : null}
        </div>
        <div className="hd-modal__row">
          <span>{S.project}</span>
          <select aria-label={S.project} className="hd-select" onChange={e => setProject(e.target.value)} value={project}>
            <option value="">{S.none}</option>
            {areas.map(([area, list]) => (
              <optgroup key={area} label={area}>
                {list.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="hd-modal__row">
          <label className="hd-check-label"><input checked={archived} onChange={e => setArchived(e.target.checked)} type="checkbox" />{S.archive}</label>
          {t.page_url ? <button className="hd-link" onClick={() => rt.openExternal(t.page_url!)} type="button">{S.openInNotion}</button> : null}
        </div>
        <TaskBody pageUrl={t.page_url} taskId={t.id} />
        {confirming ? <ConfirmDelete onNo={() => setConfirming(false)} onYes={() => { onClose(); void api.remove(t.id, t.title) }} title={t.title} /> : null}
        <div className="hd-modal__actions">
          <button className="hd-btn hd-btn--danger" onClick={() => setConfirming(true)} type="button">{S.delete}</button>
          <button className="hd-btn hd-btn--quiet" onClick={onClose} type="button">{S.close}</button>
          <button className="hd-btn" type="submit">{S.save}</button>
        </div>
      </form>
    </div>
  )
}

export function Board({ data, loading, now, api, view, onView, onRefresh }: {
  data: TodosApi | undefined
  loading?: boolean
  now: Date
  api: TodoApi
  view: CenterView
  onView: (v: CenterView) => void
  onRefresh: () => void
}) {
  const [order, setOrder] = useState<Record<string, string[]>>({})
  const [editing, setEditing] = useState<string | null>(null)
  const [adding, setAdding] = useState('')
  const [showDone, setShowDone] = useState(false)
  const [over, setOver] = useState<string | null>(null)
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const items = data?.items ?? []
  const columns = data?.columns?.length ? data.columns : ['Inbox', 'Next Action', 'Not started', 'In progress', DONE]
  const projects = new Map((data?.projects ?? []).map(p => [p.id, p]))
  const byCol = (c: string) => ordered(items.filter(t => t.status === c), order[c])
  const editingTask = items.find(t => t.id === editing)

  const drop = (col: string, e: React.DragEvent) => {
    e.preventDefault()
    setOver(null)
    const id = e.dataTransfer.getData('text/hd-task')
    const task = items.find(t => t.id === id)
    if (!task) return
    const beforeId = (e.target as HTMLElement).closest('[data-id]')?.getAttribute('data-id')
    if (task.status !== col) {
      void api.update(id, { status: col })
      return
    }
    const ids = byCol(col).map(t => t.id).filter(x => x !== id)
    const at = beforeId && beforeId !== id ? ids.indexOf(beforeId) : ids.length
    ids.splice(at < 0 ? ids.length : at, 0, id)
    setOrder({ ...order, [col]: ids })
  }

  const header = (
    <div className="hd-board__head">
      <h2>{S.boardTitle}</h2>
      <ViewSeg onView={onView} view={view} />
      <span className="hd-sec__meta">
        {data?.connected ? <><b>{items.filter(t => !t.done).length}</b>{S.openTasks}</> : null}
      </span>
      <button aria-label={S.refreshBoard} className="hd-iconbtn" onClick={onRefresh} title={S.refresh} type="button">
        <svg className="hd-ui" viewBox="0 0 16 16"><path d="M13.2 8a5.2 5.2 0 1 1-1.5-3.7" /><path d="M12.2 1.9v2.7H9.5" /></svg>
      </button>
    </div>
  )

  if (!data?.connected || data.error) {
    return (
      <section aria-label={S.taskBoard} className="hd-board">
        {header}
        <div className="hd-board__empty">
          {loading ? <p className="hd-note">{S.loading}</p> : <Notice>{data?.error ?? data?.notice ?? S.notionNotConnected}</Notice>}
        </div>
      </section>
    )
  }

  return (
    <section aria-label={S.taskBoard} className="hd-board">
      {header}
      <div className="hd-board__cols">
        {columns.map(col => {
          const cards = byCol(col)
          const folded = col === DONE && !showDone
          return (
            <div
              className={`hd-col-b${over === col ? ' is-over' : ''}`}
              key={col}
              onDragLeave={e => e.currentTarget === e.target && setOver(null)}
              onDragOver={e => { e.preventDefault(); setOver(col) }}
              onDrop={e => drop(col, e)}
            >
              <header className={`hd-col-b__head hd-st-top--${statusKey(col)}`}>
                <i className={`hd-st hd-st--${statusKey(col)}`} />
                <h3>{col}</h3>
                <span>{cards.length}</span>
                {col === DONE ? <button className="hd-link" onClick={() => setShowDone(!showDone)} type="button">{showDone ? S.collapse : S.twoWeeks}</button> : null}
              </header>
              {col === columns[0] ? (
                <form
                  className="hd-card hd-card--add"
                  onSubmit={e => {
                    e.preventDefault()
                    const title = adding.trim()
                    if (!title) return
                    setAdding('')
                    void api.add(title, { status: col })
                  }}
                >
                  <input aria-label={S.addTo(col)} className="hd-input" onChange={e => setAdding(e.target.value)} placeholder={S.addPlaceholder} value={adding} />
                </form>
              ) : null}
              {folded ? null : (
                <ul className="hd-col-b__cards">
                  {cards.map(t => (
                    <Card
                      key={t.id}
                      now={now}
                      onDragStart={e => {
                        e.dataTransfer.setData('text/hd-task', t.id)
                        e.dataTransfer.effectAllowed = 'move'
                      }}
                      onMenu={(x, y) => setMenu({ id: t.id, x, y })}
                      onOpen={() => setEditing(t.id)}
                      project={projects.get(t.project_ids?.[0] ?? '')}
                      t={t}
                    />
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
      {editingTask ? <EditCard api={api} onClose={() => setEditing(null)} projects={data.projects} t={editingTask} /> : null}
      {menu ? (
        <div className="hd-menu-veil" onClick={() => setMenu(null)} onContextMenu={e => { e.preventDefault(); setMenu(null) }} onKeyDown={e => e.key === 'Escape' && setMenu(null)} role="presentation">
          <div className="hd-menu" role="menu" style={{ left: menu.x, top: menu.y }}>
            <button autoFocus onClick={() => { setEditing(menu.id); setMenu(null) }} role="menuitem" type="button">{S.openEdit}</button>
            {columns.filter(c => c !== items.find(t => t.id === menu.id)?.status).map(c => (
              <button key={c} onClick={() => { void api.update(menu.id, { status: c }); setMenu(null) }} role="menuitem" type="button">
                <i className={`hd-st hd-st--${statusKey(c)}`} />{S.moveTo(c)}
              </button>
            ))}
            <button className="is-danger" onClick={() => { setConfirmId(menu.id); setMenu(null) }} role="menuitem" type="button">{S.deleteEllipsis}</button>
          </div>
        </div>
      ) : null}
      {confirmId ? (
        <div className="hd-modal" onClick={e => e.target === e.currentTarget && setConfirmId(null)} role="presentation">
          <div className="hd-modal__box">
            <ConfirmDelete
              onNo={() => setConfirmId(null)}
              onYes={() => { const t = items.find(x => x.id === confirmId); setConfirmId(null); if (t) void api.remove(t.id, t.title) }}
              title={items.find(x => x.id === confirmId)?.title ?? ''}
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}
