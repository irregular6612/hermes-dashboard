/** The dashboard page: top bar, two foldable side columns, the centre (graph or board) and the deck. */
import { queryClient, useQuery, useTheme } from '@hermes/plugin-sdk'
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { FoldContext } from './components/common'
import { Board } from './components/board'
import { type MediaApi, MediaBoard, type MediaItem } from './components/media'
import { BRAIN_SLOT, BrainChanges, Chores, ConceptsMeter, PapersMeter } from './components/deck'
import { DayRuler, DdayHorizon, Timeline, WeekList } from './components/left'
import { BaseView } from './components/base-view'
import { type NoteRef, Reader } from './components/reader'
import { PeopleLock, usePeopleLock } from './components/people-lock'
import { GenericSection, MailList, type TodoApi, TodoList } from './components/right'
import { buildModel, findByTitle, type GNode, type GraphApi, type Mark } from './graph/model'
import { type CenterView, GraphView } from './graph/view'
import {
  type CalendarApi, concepts, ddays, events, papers, podcastNext, sourceMarks, studyBlocks, type Today, type Todo, type TodosApi,
  todayAxis, usageRows
} from './model'
import { clamp, type Col, DEFAULT_LAYOUT, deckColumns, type Layout, LIMITS, move, nudge, placed, resizeDeck } from './layout'
import { DragContext, type DragApi, Slot, Splitter, Zone } from './components/layout-ui'
import { rt } from './runtime'
import { errInfo, hm, isoWeek, pad2 } from './util'
import { type Lang, language, S, setLanguage } from './i18n'

interface GoogleStatus {
  connected: boolean
  error?: string | null
  sign_in: string
}

const KNOWN = new Set(['schedule', 'week', 'dday', 'study', 'podcast', 'mail', 'brain', 'papers', 'concepts', 'books', 'chores'])
const SECTION_PANELS = ['dday', 'brain', 'papers', 'concepts', 'books', 'chores', 'mail']
const SUN ='M8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1'
const MOON = 'M12.9 9.7A5.2 5.2 0 0 1 6.3 3.1 5.2 5.2 0 1 0 12.9 9.7z'

function useStored<T>(key: string, fallback: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => rt.storage.get(key, fallback))
  const set = useCallback((v: T) => {
    setValue(v)
    rt.storage.set(key, v)
  }, [key])
  return [value, set]
}

function useNow(ms: number): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

function Clock() {
  const d = useNow(1000)
  return (
    <div className="hd-clock">
      <div className="hd-clock__time">{hm(d)}<span className="hd-clock__sec">{pad2(d.getSeconds())}</span></div>
      <div className="hd-clock__date"><b>{S.clockDate(d)}</b>{S.week(isoWeek(d))}</div>
    </div>
  )
}

function ago(ts: number, now: Date): string {
  if (!ts) return '—'
  const m = Math.round((now.getTime() - ts) / 6e4)
  return m < 1 ? S.justNow : S.minutesAgo(m)
}

export function DashboardPage() {
  // The page's language: the last one the backend named (kept in ctx.storage), until /today says otherwise.
  const [lang, setLang] = useState<Lang>(() => {
    setLanguage(rt.storage.get<Lang>('language', 'en'))
    return language()
  })
  const host = useTheme()
  const now = useNow(30000)
  const [themePref, setThemePref] = useStored<'auto' | 'dark' | 'light'>('theme', 'auto')
  const theme = themePref === 'auto' ? host?.resolvedMode ?? 'dark' : themePref
  const [panels, setPanels] = useStored<{ left: string; right: string }>('panels', { left: 'open', right: 'open' })
  const [pane, setPane] = useStored<'time' | 'work'>('pane', 'time')
  const [folded, setFolded] = useStored<Record<string, boolean>>('folded', {})
  const [view, setView] = useStored<CenterView>('view', 'brain')
  const [offByView, setOffByView] = useStored<Record<string, string[]>>('off', {})
  // "읽은 상태" pick on the wiki graph; the deck's status labels set it too and switch to the wiki graph
  const [mark, setMark] = useState<Mark>(null)
  const markFromDeck = (m: Mark) => {
    setView('wiki')
    setReader(null)
    setMark(m)
  }
  // Panel places and area sizes. Saved when a drag ends, not on every pointer move.
  const [layout, setLayoutState] = useState<Layout>(() => ({ ...DEFAULT_LAYOUT, ...rt.storage.get<Partial<Layout>>('layout', {}) }))
  const layoutRef = useRef(layout)
  const setLayout = useCallback((f: (l: Layout) => Layout) => setLayoutState(l => (layoutRef.current = f(l))), [])
  const persistLayout = useCallback(() => rt.storage.set('layout', layoutRef.current), [])
  const saveLayout = useCallback((l: Layout) => {
    layoutRef.current = l
    setLayoutState(l)
    rt.storage.set('layout', l)
  }, [])
  const grab = useRef<{ deckW: Record<string, number>; a: number; b: number; size: number } | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [dropAt, setDropAt] = useState<DragApi['over']>(null)
  const [hoverTitle, setHoverTitle] = useState<string | null>(null)
  // Notes visited in the reader, newest last. Opening from the graph or deck starts over; following a link adds one.
  const [visits, setVisits] = useState<NoteRef[]>([])
  const reader = visits[visits.length - 1] ?? null
  const setReader = useCallback((n: NoteRef | null) => setVisits(n ? [n] : []), [])
  const [toast, setToast] = useState<{ msg: string; action?: { label: string; run: () => void } } | null>(null)
  const [overrides, setOverrides] = useState<Record<string, Partial<Todo> & { hidden?: boolean }>>({})
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const say = useCallback((msg: string, action?: { label: string; run: () => void }, ms = 4500) => {
    setToast({ msg, action })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), ms)
  }, [])

  const today = useQuery<Today>({ queryKey: ['hd', 'today'], queryFn: () => rt.rest<Today>('/today'), refetchInterval: 60000 })
  const serverLang = today.data?.language
  useEffect(() => {
    if ((serverLang === 'en' || serverLang === 'ko') && serverLang !== lang) {
      setLanguage(serverLang)
      rt.storage.set('language', serverLang)
      setLang(serverLang)   // the root below is keyed by it, so every view re-renders with the new words
    }
  }, [serverLang, lang])
  const cal = useQuery<CalendarApi>({ queryKey: ['hd', 'calendar'], queryFn: () => rt.rest<CalendarApi>('/calendar?days=7'), refetchInterval: 60000 })
  const todos = useQuery<TodosApi>({ queryKey: ['hd', 'todos'], queryFn: () => rt.rest<TodosApi>('/todos'), refetchInterval: 180000 })
  // The 사람 area is locked: without a token the server leaves it out of the brain graph.
  const people = usePeopleLock()
  const brainQ = useQuery<GraphApi>({
    queryKey: ['hd', 'graph', 'brain', people.token ? 'open' : 'locked'],
    queryFn: async () => {
      if (!people.token) return rt.rest<GraphApi>('/graph?view=brain')
      try {
        return await rt.rest<GraphApi>('/graph/people', { method: 'POST', body: { token: people.token } })
      } catch (e) {
        if (errInfo(e).code === 'locked') people.lock()
        return rt.rest<GraphApi>('/graph?view=brain')
      }
    },
    refetchInterval: 300000
  })
  const wikiQ = useQuery<GraphApi>({ queryKey: ['hd', 'graph', 'wiki'], queryFn: () => rt.rest<GraphApi>('/graph?view=wiki'), refetchInterval: 300000, enabled: view === 'wiki' })
  const mediaQ = useQuery<MediaApi>({ queryKey: ['hd', 'media'], queryFn: () => rt.rest<MediaApi>('/media'), refetchInterval: 120000, enabled: view === 'media' })
  const [mediaMoves, setMediaMoves] = useState<Record<string, MediaItem['status']>>({})
  const brainModel = useMemo(() => (brainQ.data ? buildModel(brainQ.data, new Date()) : null), [brainQ.data])
  const wikiModel = useMemo(() => (wikiQ.data ? buildModel(wikiQ.data, new Date()) : null), [wikiQ.data])
  const model = view === 'wiki' ? wikiModel : brainModel

  const sections = today.data?.sections ?? {}
  const usage = useMemo(() => usageRows(sections.usage), [sections.usage])
  const evs = useMemo(() => events(cal.data), [cal.data])
  const taskItems = useMemo(() => {
    return (todos.data?.items ?? [])
      .map(t => ({ ...t, ...overrides[t.id] }))
      .filter(t => !(t as { hidden?: boolean }).hidden)
  }, [todos.data, overrides])
  const axis = useMemo(() => todayAxis(evs, taskItems, usage, now), [evs, taskItems, usage, now])
  const dd = useMemo(() => ddays(sections.dday), [sections.dday])

  const refetchTodos = useCallback(() => queryClient.invalidateQueries({ queryKey: ['hd', 'todos'] }), [])
  const todoApi: TodoApi = useMemo(() => ({
    async add(title, extra) {
      try {
        await rt.rest('/todos', { method: 'POST', body: { title, ...extra } })
        await refetchTodos()
      } catch (e) {
        say(S.addFailed(errInfo(e).message))
      }
    },
    async update(id, changes) {
      const local: Partial<Todo> & { hidden?: boolean } = {}
      if (changes.title) local.title = changes.title
      if (changes.status) { local.status = changes.status; local.done = changes.status === 'Completed' }
      if (changes.done !== undefined) { local.done = changes.done; local.status = changes.done ? 'Completed' : 'Next Action' }
      if ('priority' in changes) local.priority = (changes.priority ?? null) as Todo['priority']
      if ('due' in changes) { local.due = changes.due ?? null; local.due_has_time = !!changes.due && changes.due.length > 10 }
      if ('project' in changes) local.project_ids = changes.project ? [changes.project] : []
      if (changes.archived) local.hidden = true
      setOverrides(o => ({ ...o, [id]: { ...o[id], ...local } }))
      try {
        await rt.rest(`/todos/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes })
        await refetchTodos()
      } catch (e) {
        say(S.updateFailed(errInfo(e).message))
      } finally {
        setOverrides(o => {
          const { [id]: _drop, ...rest } = o
          return rest
        })
      }
    },
    async remove(id, title) {
      setOverrides(o => ({ ...o, [id]: { ...o[id], hidden: true } }))
      const unhide = () => setOverrides(o => {
        const { [id]: _drop, ...rest } = o
        return rest
      })
      try {
        await rt.rest(`/todos/${encodeURIComponent(id)}`, { method: 'DELETE' })
        await refetchTodos()
        unhide()
        say(S.trashed(title), {
          label: S.undo,
          run: () => void rt.rest(`/todos/${encodeURIComponent(id)}/restore`, { method: 'POST' })
            .then(() => refetchTodos())
            .catch(e => say(S.undoFailed(errInfo(e).message)))
        }, 8000)
      } catch (e) {
        unhide()
        say(S.deleteFailed(errInfo(e).message))
      }
    }
  }), [refetchTodos, say])

  // refresh the task list when the window comes back into focus
  useEffect(() => {
    const onFocus = () => void refetchTodos()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refetchTodos])

  const refetchMedia = useCallback(() => queryClient.invalidateQueries({ queryKey: ['hd', 'media'] }), [])
  const mediaData = useMemo(() => (mediaQ.data ? { ...mediaQ.data, items: mediaQ.data.items.map(m => (mediaMoves[m.id] ? { ...m, status: mediaMoves[m.id]! } : m)) } : undefined), [mediaQ.data, mediaMoves])
  const moveMedia = useCallback(async (m: MediaItem, status: MediaItem['status']) => {
    setMediaMoves(x => ({ ...x, [m.id]: status }))
    try {
      await rt.rest('/media/status', { method: 'POST', body: { id: m.id, status, base: m.hash } })
      await refetchMedia()
    } catch (e) {
      const info = errInfo(e)
      if (info.code === 'conflict') say(S.mediaConflict, { label: S.reload, run: () => void refetchMedia() }, 8000)
      else say(S.moveFailed(info.message))
    } finally {
      setMediaMoves(x => {
        const { [m.id]: _drop, ...rest } = x
        return rest
      })
    }
  }, [refetchMedia, say])

  const openNode = useCallback((n: GNode) => {
    setReader({ view: view === 'wiki' ? 'wiki' : 'brain', id: n.id, slot: n.slot })
  }, [view])

  const follow = useCallback((target: string) => {
    if (/\.base$/i.test(target)) {   // an Obsidian base opens as its table
      setVisits(v => [...v, { view: 'wiki', id: target, slot: 'concepts', kind: 'base' }])
      return
    }
    const m = reader?.view === 'wiki' ? wikiModel : brainModel
    const t = target.toLowerCase()
    const n = m?.nodes.find(x => x.id.toLowerCase() === t) ?? m?.nodes.find(x => x.id.toLowerCase().split('/').pop() === t.split('/').pop()) ?? (m ? findByTitle(m.nodes, target) : undefined)
    if (n) setVisits(v => [...v, { view: reader?.view ?? 'brain', id: n.id, slot: n.slot }])
    else say(S.notInGraph(target))
  }, [reader, wikiModel, brainModel, say])

  const openBrainTitle = useCallback((title: string) => {
    const n = brainModel ? findByTitle(brainModel.nodes, title) : undefined
    if (n) setReader({ view: 'brain', id: n.id, slot: n.slot })
    else say(S.notFoundInGraph(title))
  }, [brainModel, say])

  const refreshAll = async () => {
    try {
      await rt.rest('/refresh', { method: 'POST' })
    } catch (e) {
      say(errInfo(e).message)
    }
    await queryClient.invalidateQueries({ queryKey: ['hd'] })
  }

  /** "다시 확인" on one deck panel: re-run only that section's source, then reload the sections. */
  const refreshSection = (id: string) => async () => {
    try {
      await rt.rest(`/refresh?section=${encodeURIComponent(id)}`, { method: 'POST' })
    } catch (e) {
      say(errInfo(e).message)
    }
    await queryClient.invalidateQueries({ queryKey: ['hd', 'today'] })
  }

  const fold = useMemo(() => {
    const sources = sourceMarks(today.data)
    sources.set('todo', [{
      key: 'todo',
      bad: !!todos.data?.error,
      title: S.todoSource(todos.data?.connected ? todos.data.error ?? S.ok : S.notConnected)
    }])
    return { folded, sources, toggle: (id: string) => setFolded({ ...folded, [id]: !folded[id] }) }
  }, [folded, setFolded, today.data, todos.data])
  const off = offByView[view] ?? []
  const toggleGroup = (id: string) => setOffByView({ ...offByView, [view]: off.includes(id) ? off.filter(x => x !== id) : [...off, id] })
  const google = (cal.data as { google?: GoogleStatus } | undefined)?.google
  const extras = Object.values(sections).filter(s => !KNOWN.has(s.id))
  const leftOpen = panels.left !== 'closed'
  const rightOpen = panels.right !== 'closed'

  // ── panels: every box that can be dragged to another place ──
  const panelEls: Record<string, ReactNode> = {
    dday: <DdayHorizon dated={dd.dated} now={now} undated={dd.undated} />,
    timeline: (
      <Timeline
        notice={cal.data?.live ? null : cal.data?.notice}
        now={now}
        podcast={podcastNext(sections.podcast)}
        rows={axis}
        study={studyBlocks(sections.study)}
        unplaced={(cal.data?.unplaced ?? []).filter(u => u.section === 'schedule').map(u => ({ title: u.title, tone: (u.tone ?? undefined) as 'muted' | undefined }))}
      />
    ),
    week: <WeekList evs={evs} now={now} unplaced={(cal.data?.unplaced ?? []).filter(u => u.section === 'week')} />,
    brain: <BrainChanges now={now} onHover={setHoverTitle} onOpen={openBrainTitle} section={sections.brain} />,
    papers: <PapersMeter mark={mark} now={now} onMark={markFromDeck} onOpen={id => setReader({ view: 'wiki', id, slot: 'papers' })} onRefresh={refreshSection('papers')} p={papers(sections.papers)} section={sections.papers} />,
    concepts: <ConceptsMeter c={concepts(sections.concepts)} mark={mark} onMark={markFromDeck} now={now} onOpen={id => setReader({ view: 'wiki', id, slot: 'concepts' })} onRefresh={refreshSection('concepts')} section={sections.concepts} />,
    books: <ConceptsMeter c={concepts(sections.books)} mark={mark} onMark={markFromDeck} id="books" noun={S.bookNoun} now={now} onOpen={id => setReader({ view: 'wiki', id, slot: 'concepts' })} onRefresh={refreshSection('books')} section={sections.books} unit={S.unitBooks} />,
    chores: <Chores section={sections.chores} />,
    todo: (
      <TodoList
        api={todoApi}
        connected={!!todos.data?.connected}
        error={todos.data?.error}
        items={taskItems}
        notice={todos.data?.notice}
        now={now}
        onOpenBoard={() => setView('board')}
      />
    ),
    mail: <MailList now={now} section={sections.mail} />,
    ...Object.fromEntries(extras.map(s => [`x:${s.id}`, <GenericSection key={s.id} now={now} section={s} />]))
  }
  // A panel fed by one Today section appears only when the sources file has that section.
  if (today.data) for (const id of SECTION_PANELS) if (!sections[id]) delete panelEls[id]
  const label = (id: string) => S.panel[id] ?? sections[id.replace(/^x:/, '')]?.title ?? id
  const order = placed(layout.order, Object.keys(panelEls))
  const dragApi: DragApi = {
    dragging,
    over: dropAt,
    start: id => setDragging(id),
    end: () => {
      setDragging(null)
      setDropAt(null)
    },
    hover: setDropAt,
    drop: (col, target) => {
      if (dragging) {
        const rest = order[col].filter(x => x !== dragging)
        const i = target ? rest.indexOf(target.id) : -1
        const before = i < 0 ? null : target!.after ? rest[i + 1] ?? null : rest[i]!
        saveLayout({ ...layout, order: move(order, dragging, col, before) })
      }
      setDragging(null)
      setDropAt(null)
    },
    nudge: (id, by) => saveLayout({ ...layout, order: nudge(order, id, by) })
  }
  const slots = (col: Col) => order[col].map((id, i) => (
    <Slot
      col={col}
      id={id}
      key={id}
      label={label(id)}
      tail={col === 'deck' && i < order.deck.length - 1 ? (
        <Splitter
          axis="x"
          className="hd-split--deckcol"
          label={S.between(label(id), label(order.deck[i + 1]!))}
          onDrag={dx => {
            const b = grab.current
            if (b) setLayout(l => ({ ...l, deckW: resizeDeck(b.deckW, id, order.deck[i + 1]!, b.a, b.b, dx) }))
          }}
          onEnd={persistLayout}
          onReset={() => saveLayout({ ...layout, deckW: {} })}
          onStart={() => {
            const box = (x: string) => document.querySelector(`.hd-deck [data-panel="${CSS.escape(x)}"]`)?.getBoundingClientRect().width ?? 200
            grab.current = { deckW: layout.deckW, a: box(id), b: box(order.deck[i + 1]!), size: 0 }
          }}
        />
      ) : null}
    >
      {panelEls[id]}
    </Slot>
  ))
  const sideStyle = {
    ...(layout.wl ? { '--hd-wl': `${layout.wl}px` } : {}),
    ...(layout.wr ? { '--hd-wr': `${layout.wr}px` } : {})
  } as React.CSSProperties
  const sideSplit = (side: 'l' | 'r') => (
    <Splitter
      axis="x"
      className={`hd-split--${side}`}
      label={side === 'l' ? S.timeWidth : S.workWidth}
      onDrag={dx => {
        const b = grab.current
        if (b) setLayout(l => ({ ...l, [side === 'l' ? 'wl' : 'wr']: Math.round(clamp(b.size + (side === 'l' ? dx : -dx), LIMITS.side)) }))
      }}
      onEnd={persistLayout}
      onReset={() => saveLayout({ ...layout, [side === 'l' ? 'wl' : 'wr']: null })}
      onStart={() => {
        const w = document.getElementById(side === 'l' ? 'hd-col-time' : 'hd-col-work')?.getBoundingClientRect().width ?? 320
        grab.current = { deckW: layout.deckW, a: 0, b: 0, size: w }
      }}
    />
  )

  return (
    <FoldContext.Provider value={fold}>
     <DragContext.Provider value={dragApi}>
      <div className={`hd${dragging ? ' is-moving' : ''}`} key={lang} lang={lang} data-left={leftOpen ? 'open' : 'closed'} data-pane={pane} data-right={rightOpen ? 'open' : 'closed'} data-theme={theme}>
        <header className="hd-top" style={sideStyle}>
          <Clock />
          <DayRuler now={now} rows={axis} />
          <div className="hd-status">
            <span className="hd-synced" title={S.lastSync}>{ago(today.dataUpdatedAt, now)}</span>
            <button aria-label={S.refreshAll} className="hd-iconbtn" onClick={() => void refreshAll()} title={S.refreshAll} type="button">
              <svg className="hd-ui" viewBox="0 0 16 16"><path d="M13.2 8a5.2 5.2 0 1 1-1.5-3.7" /><path d="M12.2 1.9v2.7H9.5" /></svg>
            </button>
            <button
              aria-label={S.resetLayout}
              className="hd-iconbtn"
              disabled={JSON.stringify(layout) === JSON.stringify(DEFAULT_LAYOUT)}
              onClick={() => saveLayout(DEFAULT_LAYOUT)}
              title={S.resetLayoutTitle}
              type="button"
            >
              <svg className="hd-ui" viewBox="0 0 16 16"><rect height="11" rx="1.5" width="12" x="2" y="2.5" /><path d="M6.5 2.5v11M6.5 8H14" /></svg>
            </button>
            <button aria-label={S.toTheme(theme === 'dark')} className="hd-iconbtn" onClick={() => setThemePref(theme === 'dark' ? 'light' : 'dark')} title={S.toTheme(theme === 'dark')} type="button">
              <svg className="hd-ui" viewBox="0 0 16 16"><path d={theme === 'dark' ? SUN : MOON} /></svg>
            </button>
          </div>
        </header>

        <div className="hd-body" style={sideStyle}>
          <aside aria-label={S.timeColumn} className="hd-col hd-col--time" id="hd-col-time">
            <Zone className="hd-col__inner" col="left" inert={!leftOpen ? true : undefined}>
              {today.isError ? <p className="hd-notice hd-notice--bad">{errInfo(today.error).message}</p> : null}
              {today.data?.errors?.length ? <p className="hd-notice hd-notice--bad">{today.data.errors.join(' · ')}</p> : null}
              <GoogleNotice google={google} />
              {slots('left')}
            </Zone>
          </aside>

          <main className="hd-center">
            <div className="hd-stage">
              {view === 'media' ? (
                <MediaBoard
                  data={mediaData}
                  error={mediaQ.isError ? errInfo(mediaQ.error).message : ''}
                  loading={mediaQ.isLoading}
                  onMove={(m, st) => void moveMedia(m, st)}
                  onOpen={m => setReader({ view: 'wiki', id: m.id, slot: 'papers', kind: 'media' })}
                  onRefresh={() => void refetchMedia()}
                  onView={setView}
                  view={view}
                />
              ) : view === 'board' ? (
                <Board api={todoApi} data={todos.data ? { ...todos.data, items: taskItems } : undefined} loading={todos.isLoading} now={now} onRefresh={() => void refetchTodos()} onView={setView} view={view} />
              ) : (
                <GraphView
                  error={(view === 'wiki' ? wikiQ : brainQ).isError ? errInfo((view === 'wiki' ? wikiQ : brainQ).error).message : ''}
                  external={view === 'brain' ? hoverTitle : null}
                  loading={(view === 'wiki' ? wikiQ : brainQ).isLoading}
                  mark={mark}
                  model={model}
                  onMark={setMark}
                  off={off}
                  onOpen={openNode}
                  lock={view === 'brain' && (people.token || brainQ.data?.groups?.some(g => g.locked)) ? <PeopleLock state={people} /> : null}
                  onToggleGroup={toggleGroup}
                  onView={setView}
                  theme={theme}
                  view={view}
                />
              )}
              {reader?.kind === 'base' ? (
                <BaseView
                  key={`${visits.length}:base:${reader.id}`}
                  note={reader}
                  onBack={visits.length > 1 ? () => setVisits(v => v.slice(0, -1)) : undefined}
                  onClose={() => setReader(null)}
                  onFollow={follow}
                />
              ) : reader ? (
                <Reader
                  key={`${visits.length}:${reader.view}:${reader.id}`}
                  note={reader}
                  onBack={visits.length > 1 ? () => setVisits(v => v.slice(0, -1)) : undefined}
                  onClose={() => setReader(null)}
                  onFollow={follow}
                  unlock={people.token}
                />
              ) : null}
            </div>
            <Zone
              className={`hd-deck${layout.deckH ? ' is-fixed' : ''}${order.deck.length ? '' : ' is-empty'}`}
              col="deck"
              style={{ '--hd-deck-cols': deckColumns(order.deck, layout.deckW), ...(layout.deckH ? { '--hd-deck-height': `${layout.deckH}px` } : {}) } as React.CSSProperties}
            >
              <Splitter
                axis="y"
                className="hd-split--deckh"
                label={S.deckHeight}
                onDrag={dy => {
                  const b = grab.current
                  const room = (document.querySelector('.hd-center')?.getBoundingClientRect().height ?? 800) - 160
                  if (b) setLayout(l => ({ ...l, deckH: Math.round(clamp(b.size - dy, [LIMITS.deckH[0], Math.max(LIMITS.deckH[0], Math.min(LIMITS.deckH[1], room))])) }))
                }}
                onEnd={persistLayout}
                onReset={() => saveLayout({ ...layout, deckH: null })}
                onStart={() => {
                  grab.current = { deckW: layout.deckW, a: 0, b: 0, size: document.querySelector('.hd-deck')?.getBoundingClientRect().height ?? 220 }
                }}
              />
              {slots('deck')}
            </Zone>
          </main>

          <aside aria-label={S.workColumn} className="hd-col hd-col--work" id="hd-col-work">
            <Zone className="hd-col__inner" col="right" inert={!rightOpen ? true : undefined}>
              {slots('right')}
            </Zone>
          </aside>
          {leftOpen ? sideSplit('l') : null}
          {rightOpen ? sideSplit('r') : null}

          <div aria-label={S.sidePanels} className="hd-tabs" role="tablist">
            <button aria-selected={pane === 'time'} onClick={() => setPane('time')} role="tab" type="button">{S.tabTime}</button>
            <button aria-selected={pane === 'work'} onClick={() => setPane('work')} role="tab" type="button">{S.tabWork}</button>
          </div>

          <button
            aria-controls="hd-col-time"
            aria-expanded={leftOpen}
            aria-label={leftOpen ? S.hideTime : S.showTime}
            className="hd-handle hd-handle--l"
            onClick={() => setPanels({ ...panels, left: leftOpen ? 'closed' : 'open' })}
            title={leftOpen ? S.hideTime : S.showTime}
            type="button"
          >
            <svg className="hd-ui" viewBox="0 0 10 10"><path d="M6.5 1.5 3 5l3.5 3.5" /></svg>
          </button>
          <button
            aria-controls="hd-col-work"
            aria-expanded={rightOpen}
            aria-label={rightOpen ? S.hideWork : S.showWork}
            className="hd-handle hd-handle--r"
            onClick={() => setPanels({ ...panels, right: rightOpen ? 'closed' : 'open' })}
            title={rightOpen ? S.hideWork : S.showWork}
            type="button"
          >
            <svg className="hd-ui" viewBox="0 0 10 10"><path d="M3.5 1.5 7 5 3.5 8.5" /></svg>
          </button>
        </div>
        {toast ? (
          <div className="hd-toast" role="status">
            <span>{toast.msg}</span>
            {toast.action ? (
              <button className="hd-toast__action" onClick={() => { const run = toast.action!.run; setToast(null); run() }} type="button">{toast.action.label}</button>
            ) : null}
          </div>
        ) : null}
      </div>
     </DragContext.Provider>
    </FoldContext.Provider>
  )
}

/** Google Calendar: while Hermes has no Google sign-in for this plugin, say how to make one (a terminal command;
 *  the page cannot start a sign-in). Nothing once connected. */
function GoogleNotice({ google }: { google?: GoogleStatus }) {
  if (!google || google.connected) return null
  return (
    <p className="hd-notice hd-notice--quiet" title={google.error ?? undefined}>
      {S.googleNotice} <code>{google.sign_in}</code>
    </p>
  )
}
