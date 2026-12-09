/** Pure transforms from the backend's payloads to what each view draws (tested in model.test.ts). */

import { type Lang, S } from './i18n'
import { dayDiff, hm, parseTime, sameDay } from './util'

export interface Item {
  title: string
  detail?: string
  badge?: string
  time?: string
  time_label?: string
  tone?: 'good' | 'warn' | 'bad' | 'muted'
  progress?: number
  url?: string
  /** a wiki note id ("AI/Papers/Name") that opens in the reader */
  note?: string
}

export interface Section {
  id: string
  title: string
  items: Item[]
  note?: string | null
  total?: number
  status: 'ok' | 'stale' | 'error'
  error?: string | null
  read_at?: string
}

export interface Today {
  date: string
  errors: string[]
  order: string[]
  sections: Record<string, Section>
  /** the `language` setting; the page's words follow it */
  language?: Lang
}

export interface CalEventApi {
  title: string
  start: string
  end: string
  all_day: boolean
  location?: string
  calendar?: string
  color?: string | null
  done?: boolean
}

export interface CalendarApi {
  provider: string
  live: boolean
  notice?: string | null
  events: CalEventApi[]
  unplaced: { title: string; tone?: string | null; section: string }[]
}

export interface CalEvent {
  title: string
  start: Date
  end: Date
  allDay: boolean
  detail: string
  src: string
  done: boolean
}

export interface Todo {
  id: string
  title: string
  status: string
  due: string | null
  due_has_time?: boolean
  priority: 1 | 2 | 3 | null
  project_ids?: string[]
  page_url?: string | null
  done: boolean
}

export interface Project {
  id: string
  name: string
  status?: string | null
  area?: string | null
  deadline?: string | null
}

export interface TodosApi {
  provider: string
  connected: boolean
  notice?: string | null
  error?: string | null
  columns: string[]
  items: Todo[]
  projects: Project[]
}

export function events(cal: CalendarApi | undefined): CalEvent[] {
  const out: CalEvent[] = []
  for (const e of cal?.events ?? []) {
    const start = parseTime(e.start)
    const end = parseTime(e.end)
    if (!start || !end) continue
    out.push({
      title: e.title,
      start,
      end,
      allDay: !!e.all_day,
      detail: [e.location, e.calendar].filter(Boolean).join(' · '),
      src: 'gcal',
      done: !!e.done
    })
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime())
}

// ── AI usage ───────────────────────────────────────────────────────────────
export interface UsageRow {
  title: string
  src: string
  progress: number | null
  reset: Date | null
  windowH: number | null
  detail: string
}

const WINDOW_H: Record<string, number> = { '5시간': 5, 세션: 5, 주간: 168, '30일': 720 }

export function usageRows(section: Section | undefined): UsageRow[] {
  return (section?.items ?? []).map(it => {
    const last = it.title.split(' · ').pop() ?? ''
    return {
      title: it.title,
      src: /claude/i.test(it.title) ? 'claude' : /codex/i.test(it.title) ? 'codex' : 'hermes',
      progress: typeof it.progress === 'number' ? it.progress : null,
      reset: parseTime(it.time),
      windowH: WINDOW_H[last] ?? null,
      detail: it.detail ?? ''
    }
  })
}

/** Share of the window's time already gone, 0–100 (the ▾ on the meter). */
export function elapsedShare(reset: Date, windowH: number, now: Date): number {
  const mins = (reset.getTime() - now.getTime()) / 6e4
  return Math.max(0, Math.min(100, (1 - mins / (windowH * 60)) * 100))
}

// ── D-day ──────────────────────────────────────────────────────────────────
export interface Dday {
  title: string
  days: number
  when: string
}

export function ddays(section: Section | undefined): { dated: Dday[]; undated: Item[] } {
  const dated: Dday[] = []
  const undated: Item[] = []
  for (const it of section?.items ?? []) {
    const m = /D-(\d+)/.exec(it.title)
    if (!m) {
      undated.push(it)
      continue
    }
    const [head, rest = ''] = it.title.split(/:\s*/, 2)
    const when = rest.split(' · ')[0] ?? ''
    dated.push({ title: (head ?? it.title).trim(), days: Number(m[1]), when: /D-\d+/.test(when) ? '' : when.trim() })
  }
  dated.sort((a, b) => a.days - b.days)
  return { dated, undated }
}

// ── study and podcast (loose rows on the timeline) ──────────────────────────
export interface StudyBlock {
  title: string
  minutes: string
  lines: string[]
}

export function studyBlocks(section: Section | undefined): StudyBlock[] {
  const blocks: StudyBlock[] = []
  for (const it of section?.items ?? []) {
    const m = /^\d+\.\s*(.+?)(?:\s*\((\d+\s*분)\))?$/.exec(it.title)
    if (m) blocks.push({ title: m[1] ?? it.title, minutes: m[2]?.replace(/\s/g, '') ?? '', lines: [] })
    else if (blocks.length) blocks[blocks.length - 1]!.lines.push(it.title)
    else blocks.push({ title: it.title, minutes: '', lines: [] })
  }
  return blocks
}

export function podcastNext(section: Section | undefined): { title: string; detail: string } | null {
  const items = section?.items ?? []
  const next = items.find(i => i.badge === '다음') ?? items[0]
  if (!next) return null
  return { title: next.title.replace(/^다음:\s*/, ''), detail: (next.detail ?? '').split(' · ')[0] ?? '' }
}

// ── papers ─────────────────────────────────────────────────────────────────
export interface Papers {
  done: number
  goal: number
  pending: number
  claimed: number
  failed: number
  onDemand: number
  /** migrated notes whose Reading-Status the user set to ✅ Done */
  read: number
  recent: Item[]
}

export function papers(section: Section | undefined): Papers | null {
  const [head, ...recent] = section?.items ?? []
  const m = head && /(\d+)\s*\/\s*(\d+)/.exec(head.title)
  if (!head || !m) return null
  const num = (label: string): number => Number(new RegExp(`${label}\\s*(\\d+)`).exec(head.detail ?? '')?.[1] ?? 0)
  return {
    done: Number(m[1]),
    goal: Number(m[2]),
    pending: num('대기'),
    claimed: num('진행 중'),
    failed: num('실패'),
    onDemand: num('필요할 때'),
    read: num('읽음'),
    recent
  }
}

// ── concept-note review (frontmatter Verified, Reading-Status values) ─────
export interface Concepts {
  done: number
  doing: number
  total: number
  domains: { name: string; done: number; total: number }[]
  recent: Item[]
}

export function concepts(section: Section | undefined): Concepts | null {
  const [head, ...recent] = section?.items ?? []
  const m = head && /(\d+)\s*\/\s*(\d+)/.exec(head.title)
  if (!head || !m) return null
  const domains = (head.detail ?? '').split(' · ').flatMap(part => {
    const d = /^(.+?)\s+(\d+)\/(\d+)$/.exec(part.trim())
    return d ? [{ name: d[1]!, done: Number(d[2]), total: Number(d[3]) }] : []
  })
  const doing = Number(/(?:진행|검수) 중\s*(\d+)/.exec(head.detail ?? '')?.[1] ?? 0)
  return { done: Number(m[1]), doing, total: Number(m[2]), domains, recent }
}

// ── jobs and sources ───────────────────────────────────────────────────────
export const choreIcon = (title: string): string => (/메일|outlook|gmail/i.test(title) ? 'gmail' : 'hermes')

const SECTION_ICON: Record<string, string> = {
  schedule: 'gcal', week: 'gcal', dday: 'gcal', mail: 'gmail', chores: 'hermes', usage: 'claude',
  study: 'study', podcast: 'podcast'
}

export interface SourceMark {
  key: string
  title: string
  bad: boolean
}

/** Keep each source's status on the section that displays its data. */
export function sourceMarks(today: Today | undefined): Map<string, SourceMark[]> {
  const out = new Map<string, SourceMark[]>()
  const combined = new Map([['study', 'schedule'], ['podcast', 'schedule']])
  if (!today) return out

  for (const id of today.order) {
    const s = today.sections[id]
    if (!s) continue
    const key = SECTION_ICON[id] ?? `mono:${s.title}`
    const bad = s.status !== 'ok'
    const panel = combined.get(id) ?? id
    const marks = out.get(panel) ?? []
    marks.push({ key, bad, title: `${s.title} · ${bad ? s.error ?? s.status : S.ok}` })
    out.set(panel, marks)
  }
  return out
}

// ── one axis for today: events, TODO due times, usage resets ────────────────
export type AxisRow =
  | { kind: 'event'; title: string; time: Date; end: Date; detail: string; src: string; done: boolean }
  | { kind: 'mark'; label: string; title: string; time: Date; src: string }

export function todayAxis(evs: CalEvent[], todos: Todo[], usage: UsageRow[], now: Date): AxisRow[] {
  const rows: AxisRow[] = evs
    .filter(e => !e.allDay && sameDay(e.start, now))
    .map(e => ({ kind: 'event', title: e.title, time: e.start, end: e.end, detail: e.detail, src: e.src, done: e.done }))
  for (const t of todos) {
    const due = parseTime(t.due)
    if (!t.done && due && t.due_has_time !== false && sameDay(due, now)) rows.push({ kind: 'mark', label: S.due, title: t.title, time: due, src: 'todo' })
  }
  for (const u of usage) if (u.reset && sameDay(u.reset, now)) rows.push({ kind: 'mark', label: S.reset, title: u.title, time: u.reset, src: u.src })
  return rows.sort((a, b) => a.time.getTime() - b.time.getTime() || (a.kind === 'event' ? -1 : 1))
}

/** A due label. Date-only dues count as due at the end of that day. */
export function dueText(due: Date, done: boolean, now: Date, hasTime = true): { text: string; cls: string } {
  const day = dayDiff(due, now)
  const clock = hasTime ? ` ${hm(due)}` : ''
  const base = day === 0 ? (hasTime ? hm(due) : S.today) : day === 1 ? `${S.tomorrow}${clock}` : day === -1 ? `${S.yesterday}${clock}` : `${S.shortDate(due)}${clock}`
  const at = hasTime ? due : new Date(due.getFullYear(), due.getMonth(), due.getDate() + 1)
  const mins = (at.getTime() - now.getTime()) / 6e4
  if (done) return { text: base, cls: '' }
  if (mins < 0) return { text: S.overdue(base), cls: 'is-over' }
  return { text: base, cls: mins <= 120 ? 'is-soon' : '' }
}

/** "14:00", "Yesterday 22:17", "Mon 09:00", "Nov 24 07:30" */
export function whenText(d: Date, now: Date): string {
  const diff = dayDiff(d, now)
  if (diff === 0) return hm(d)
  if (diff === -1) return `${S.yesterday} ${hm(d)}`
  if (diff > 0 && diff < 7) return `${S.days[d.getDay()]} ${hm(d)}`
  return `${S.shortDate(d)} ${hm(d)}`
}

/** A Notion status → its colour key (st-inbox … st-done); unknown statuses get a quiet grey. */
export function statusKey(status: string | null | undefined): string {
  const k = (status ?? '').trim().toLowerCase()
  return ({ inbox: 'inbox', 'next action': 'next', 'not started': 'todo', 'in progress': 'doing', completed: 'done', done: 'done' } as Record<string, string>)[k] ?? 'other'
}
