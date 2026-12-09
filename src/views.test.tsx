import { act, fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { fromNotionDate, ordered, toNotionDate } from './components/board'
import { focusTasks } from './components/right'
import { ConceptsMeter, PapersMeter } from './components/deck'
import { ageInDays, buildModel, findByTitle, type Mark, markNodes, searchNodes } from './graph/model'
import { type DayPick, DayStrip, GraphView, hitList, MarkStrip, zoomAt } from './graph/view'
import { linkAction, toSafeMarkdown } from './markdown'
import { concepts, type Todo } from './model'

describe('markdown', () => {
  it('makes wikilinks in-page links and drops remote loads and raw HTML', () => {
    const md = toSafeMarkdown('---\ntitle: x\n---\nsee [[projects/a|에이]] and [[ECE#def]] ![[fig.webp]] ![p](https://evil/x.png) <img src="https://e/y">ok')
    expect(md).toBe('see [에이](#hd/projects%2Fa) and [ECE#def](#hd/ECE) *(attachment: fig.webp)* *(image: p)* ok')
    expect(md).not.toMatch(/https?:/)
    expect(linkAction('#hd/projects%2Fa')).toEqual({ kind: 'note', target: 'projects/a' })
    expect(linkAction('https://x.y')).toEqual({ kind: 'external', url: 'https://x.y' })
    expect(toSafeMarkdown('![[AI/SNU-100.base]]')).toBe('[▦ SNU-100](#hd/AI%2FSNU-100.base)')
    expect(linkAction('javascript:alert(1)')).toEqual({ kind: 'none' })
  })
})

describe('graph model', () => {
  const api = { view: 'brain' as const, label: 'brain', groups: [{ id: 'people', label: '사람', slot: 'people', count: 2 }, { id: 'projects', label: '프로젝트', slot: 'projects', count: 1 }],
    nodes: [{ id: 'people/a', title: '홍길동', group: 'people', mtime: new Date(2026, 10, 30, 9).getTime() / 1000 },
      { id: 'people/b', title: 'B', group: 'people', mtime: 0 }, { id: 'projects/x', title: 'Dash', group: 'projects', mtime: 0 }],
    links: [[0, 2], [2, 0], [1, 1], [0, 9]] as [number, number][] }
  it('links, degrees, edited today, search and title lookup', () => {
    const m = buildModel(api, new Date(2026, 10, 30, 12))
    expect(m.links).toHaveLength(1)
    expect(m.nodes[0]!.deg).toBe(1)
    expect(m.nodes[0]!.editedToday).toBe(true)
    expect(m.changedToday).toBe(1)
    expect(m.nodes[2]!.slot).toBe('projects')
    expect([...searchNodes(m.nodes, 'dash')!].map(n => n.id)).toEqual(['projects/x'])
    expect(searchNodes(m.nodes, '  ')).toBeNull()
    expect(findByTitle(m.nodes, '홍길동')?.id).toBe('people/a')
  })
  it('zooms around the pointer and stays inside the limits', () => {
    const v = zoomAt({ z: 1, px: 0, py: 0 }, 300, 200, 200, 150, 2)
    expect(v.z).toBe(2)
    // the point under the pointer (100, 50 from the middle) is still under it: 200 + px + 100 * 2 = 300
    expect(200 + v.px + 100 * 2).toBe(300)
    expect(150 + v.py + 50 * 2).toBe(200)
    expect(zoomAt(v, 0, 0, 200, 150, 100).z).toBe(8)
    expect(zoomAt(v, 0, 0, 200, 150, 0.01).z).toBe(0.6)
  })
  it('search lists the hits by name, skips hidden areas, and opens one on click', () => {
    const m = buildModel(api, new Date(2026, 10, 30, 12))
    const all = new Set(m.nodes)
    expect(hitList(all, []).map(n => n.title)).toEqual(['Dash', '홍길동', 'B'])
    expect(hitList(all, ['people']).map(n => n.title)).toEqual(['Dash'])
    expect(hitList(null, [])).toEqual([])
    const opened: string[] = []
    const { getByRole, getByLabelText, queryByLabelText } = render(
      <GraphView model={m} off={[]} onOpen={n => opened.push(n.id)} onToggleGroup={() => undefined} onView={() => undefined} external={null} theme="dark" view="brain" />
    )
    expect(queryByLabelText('Notes found')).toBeNull()
    fireEvent.change(getByLabelText('Find a note in the graph'), { target: { value: 'people' } })
    const list = getByLabelText('Notes found')
    expect([...list.querySelectorAll('button')].map(b => b.textContent)).toEqual(['홍길동', 'B'])
    fireEvent.click(getByRole('button', { name: 'B' }))
    expect(opened).toEqual(['people/b'])
    fireEvent.change(getByLabelText('Find a note in the graph'), { target: { value: 'zzz' } })
    expect(queryByLabelText('Notes found')).toBeNull()
    expect(getByRole('group', { name: 'Zoom' }).textContent).toContain('100%')
  })
  it('counts edits per calendar day, not per 24 hours', () => {
    const now = new Date(2026, 11, 2, 0, 30)
    const at = (d: Date) => d.getTime() / 1000
    expect(ageInDays(at(new Date(2026, 11, 1, 23, 50)), now)).toBe(1) // 40 minutes ago, but yesterday
    expect(ageInDays(at(new Date(2026, 11, 2, 0, 10)), now)).toBe(0)
    expect(ageInDays(at(new Date(2026, 10, 25, 12)), now)).toBe(7)
    const m = buildModel({ ...api, nodes: [
      { id: 'a', title: 'a', group: 'people', mtime: at(new Date(2026, 11, 2, 0, 5)) },
      { id: 'b', title: 'b', group: 'people', mtime: at(new Date(2026, 11, 1, 9)) },
      { id: 'c', title: 'c', group: 'people', mtime: at(new Date(2026, 11, 1, 22)) },
      { id: 'd', title: 'd', group: 'people', mtime: at(new Date(2026, 10, 1)) },
    ], links: [] }, now)
    expect(m.byAge).toEqual([1, 2, 0, 0, 0, 0, 0])
  })
  it('day strip: off, then all days, then one day', () => {
    const picks: DayPick[] = []
    const { getByRole, queryByRole, rerender } = render(<DayStrip byAge={[3, 0, 5, 0, 0, 0, 1]} days={null} onDays={d => picks.push(d)} />)
    expect(queryByRole('button', { name: /Yesterday/ })).toBeNull()
    fireEvent.click(getByRole('button', { name: 'Changed' }))
    rerender(<DayStrip byAge={[3, 0, 5, 0, 0, 0, 1]} days="all" onDays={d => picks.push(d)} />)
    expect((getByRole('button', { name: /Yesterday/ }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(getByRole('button', { name: /2 days ago/ }))
    rerender(<DayStrip byAge={[3, 0, 5, 0, 0, 0, 1]} days={2} onDays={d => picks.push(d)} />)
    fireEvent.click(getByRole('button', { name: /2 days ago/ }))
    expect(picks).toEqual(['all', 2, 'all'])
  })
})

describe('board helpers', () => {
  it('converts dates for Notion', () => {
    expect(toNotionDate('2026-12-01T14:00', true)).toBe('2026-12-01')
    expect(toNotionDate('2026-12-01T14:00', false)).toMatch(/^2026-12-01T14:00:00[+-]\d\d:\d\d$/)
    expect(toNotionDate('', false)).toBeNull()
    expect(fromNotionDate('2026-12-01')).toEqual({ local: '2026-12-01T09:00', dateOnly: true })
    expect(fromNotionDate(null)).toEqual({ local: '', dateOnly: false })
  })
  it('keeps a local order inside a column', () => {
    const t = (id: string) => ({ id, title: id, status: 'Inbox', due: null, priority: null, done: false }) as Todo
    expect(ordered([t('a'), t('b'), t('c')], ['c', 'a']).map(x => x.id)).toEqual(['c', 'a', 'b'])
  })
  it('right panel shows overdue/today and in-progress only', () => {
    const now = new Date(2026, 10, 30, 10)
    const items = [
      { id: '1', title: 'late', status: 'Inbox', due: '2026-11-29', due_has_time: false, priority: 2, done: false },
      { id: '2', title: 'later', status: 'Inbox', due: '2026-12-05', priority: 1, done: false },
      { id: '3', title: 'doing', status: 'In progress', due: null, priority: null, done: false },
      { id: '4', title: 'done', status: 'Completed', due: '2026-11-30', priority: null, done: true }
    ] as Todo[]
    expect(focusTasks(items, now).map(x => x.title)).toEqual(['late', 'doing'])
  })
})

describe('papers', () => {
  it('a finished paper name opens its note; a failed one is plain text', () => {
    const opened: string[] = []
    const p = { done: 2, goal: 10, pending: 8, claimed: 0, failed: 1, onDemand: 0, read: 0, recent: [
      { title: 'ReAct', note: 'AI/Papers/ReAct', time: '2026-12-02T09:33:40+09:00' },
      { title: 'Broken', badge: '실패', tone: 'bad' as const }] }
    const { getByRole, queryByRole } = render(<PapersMeter now={new Date(2026, 11, 2, 10)} onOpen={id => opened.push(id)} p={p} />)
    fireEvent.click(getByRole('button', { name: 'ReAct' }))
    expect(opened).toEqual(['AI/Papers/ReAct'])
    expect(queryByRole('button', { name: 'Broken' })).toBeNull()
  })
  it('reading-state picks: nodes by state, chips toggle, deck labels set the pick', () => {
    const m = buildModel({ view: 'wiki', label: 'w', groups: [{ id: 'papers', label: '논문', slot: 'papers', count: 3 }], links: [],
      nodes: [{ id: 'a', title: 'A', group: 'papers', mtime: 0, read: 'done' }, { id: 'b', title: 'B', group: 'papers', mtime: 0, read: 'doing', verified: 'done' },
        { id: 'c', title: 'C', group: 'papers', mtime: 0 }] }, new Date())
    expect([...markNodes(m.nodes, 'read-done')!].map(n => n.id)).toEqual(['a'])
    expect([...markNodes(m.nodes, 'ver-done')!].map(n => n.id)).toEqual(['b'])
    expect(markNodes(m.nodes, null)).toBeNull()
    const picks: Mark[] = []
    const strip = render(<MarkStrip counts={[1, 1, 1, 0]} mark={null} onMark={x => picks.push(x)} />)
    fireEvent.click(strip.getByRole('button', { name: /^Read\s*\d/ }))
    expect((strip.getByRole('button', { name: /In review/ }) as HTMLButtonElement).disabled).toBe(true)
    strip.rerender(<MarkStrip counts={[1, 1, 1, 0]} mark="read-done" onMark={x => picks.push(x)} />)
    fireEvent.click(strip.getByRole('button', { name: /^Read\s*\d/ }))
    expect(picks).toEqual(['read-done', null])
    strip.unmount()
    const p = { done: 4, goal: 10, pending: 6, claimed: 0, failed: 0, onDemand: 0, read: 3, recent: [] }
    const deck = render(<PapersMeter mark={null} now={new Date()} onMark={x => picks.push(x)} p={p} />)
    fireEvent.click(deck.getByRole('button', { name: /Read 3/ }))
    expect(picks.at(-1)).toBe('read-done')
    deck.unmount()
    const c = { done: 2, doing: 1, total: 9, domains: [], recent: [] }
    const cm = render(<ConceptsMeter c={c} mark="ver-done" now={new Date()} onMark={x => picks.push(x)} />)
    fireEvent.click(cm.getByRole('button', { name: /In review 1/ }))
    expect(picks.at(-1)).toBe('ver-doing')
    fireEvent.click(cm.getByRole('button', { name: /2\s*\/ 9/ }))
    expect(picks.at(-1)).toBeNull() // already picked, so it lets go
    // without onMark the labels stay plain text
    cm.rerender(<ConceptsMeter c={c} now={new Date()} />)
    expect(cm.queryByRole('button', { name: /In review 1/ })).toBeNull()
  })
  it('the migration and concept panels re-check on demand and show it while running', async () => {
    let finish = () => {}
    const calls: string[] = []
    const run = (id: string) => () => new Promise<void>(r => { calls.push(id); finish = r })
    const p = { done: 1, goal: 10, pending: 9, claimed: 0, failed: 0, onDemand: 0, read: 0, recent: [] }
    const { getByRole } = render(<PapersMeter now={new Date(2026, 11, 3)} onRefresh={run('papers')} p={p} />)
    const btn = getByRole('button', { name: 'Check Paper wiki migration again' })
    fireEvent.click(btn)
    expect(calls).toEqual(['papers'])
    expect(btn).toHaveProperty('disabled', true)
    fireEvent.click(btn)
    expect(calls).toEqual(['papers'])  // no second run while the first is going
    await act(async () => finish())
    expect(btn).toHaveProperty('disabled', false)
    const c2 = render(<ConceptsMeter c={null} now={new Date(2026, 11, 3)} onRefresh={run('concepts')} />)
    fireEvent.click(c2.getByRole('button', { name: 'Check Concept note review again' }))
    expect(calls).toEqual(['papers', 'concepts'])
  })
  it('concept review: counts per folder and opens a recent note', () => {
    const c = concepts({ id: 'concepts', title: '개념 노트 검수', status: 'ok', items: [
      { title: '개념 노트 3 / 430개 검수', detail: '진행 중 4 · AI 2/201 · Statistics 1/50' },
      { title: 'p-value', note: 'Statistics/p-value', badge: '검수', tone: 'good', time: '2026-12-02T20:56:00+09:00' }] })
    expect(c).toMatchObject({ done: 3, doing: 4, total: 430, domains: [{ name: 'AI', done: 2, total: 201 }, { name: 'Statistics', done: 1, total: 50 }] })
    const opened: string[] = []
    const { getByRole, container } = render(<ConceptsMeter c={c} now={new Date(2026, 11, 2, 21)} onOpen={id => opened.push(id)} />)
    expect(container.textContent).toContain('Statistics 1/50')
    fireEvent.click(getByRole('button', { name: 'p-value' }))
    expect(opened).toEqual(['Statistics/p-value'])
  })
})
