import { describe, expect, it } from 'vitest'

import { ddays, dueText, elapsedShare, events, papers, podcastNext, sourceMarks, studyBlocks, todayAxis, usageRows, type Section } from './model'

const sec = (id: string, items: Section['items'], extra: Partial<Section> = {}): Section => ({ id, title: id, items, status: 'ok', ...extra })
const NOW = new Date(2026, 10, 30, 10, 42)

describe('today sections', () => {
  it('reads D-days and keeps undated lines', () => {
    const d = ddays(sec('dday', [
      { title: 'Conference draft: 2027-01-08 · D-40 (사용자 지정)' },
      { title: 'Final exam (course A): 12/14 · D-15' },
      { title: 'ICML 2027: 공식 일정/논문 마감 발표 전' }
    ]))
    expect(d.dated.map(x => [x.title, x.days])).toEqual([['Final exam (course A)', 15], ['Conference draft', 40]])
    expect(d.dated[0]!.when).toBe('12/14')
    expect(d.undated.map(x => x.title)).toEqual(['ICML 2027: 공식 일정/논문 마감 발표 전'])
  })

  it('groups study lines under their numbered block', () => {
    const b = studyBlocks(sec('study', [{ title: '1. MLE와 베이지안 추정 (50분)' }, { title: '무엇: Week13' }, { title: '왜: 시험' }, { title: '2. PropensityBench (30분)' }]))
    expect(b).toEqual([{ title: 'MLE와 베이지안 추정', minutes: '50분', lines: ['무엇: Week13', '왜: 시험'] }, { title: 'PropensityBench', minutes: '30분', lines: [] }])
  })

  it('takes the next podcast episode', () => {
    expect(podcastNext(sec('podcast', [{ title: '다음: 24회 Soaring: John Laird', detail: '38분 · 2026-10-22 공개', badge: '다음' }]))).toEqual({ title: '24회 Soaring: John Laird', detail: '38분' })
  })

  it('parses the papers head line', () => {
    const p = papers(sec('papers', [{ title: '우선순위 논문 104 / 338편 완료', detail: '대기 213 · 진행 중 0 · 실패 21 · 필요할 때 427 · 읽음 7' }, { title: 'x', badge: '실패' }]))
    expect(p).toMatchObject({ done: 104, goal: 338, pending: 213, claimed: 0, failed: 21, onDemand: 427, read: 7 })
    expect(p!.recent).toHaveLength(1)
  })

  it('maps usage rows to icons and window lengths; elapsed share is to scale', () => {
    const rows = usageRows(sec('usage', [
      { title: 'Codex · 개인 · 주간', progress: 55, time: '2026-11-30T13:52:50+09:00' },
      { title: 'Claude · 연구실 · 5시간', progress: 32, time: '2026-11-30T12:00:00+09:00' },
      { title: 'Claude · 개인', detail: '구독 안 함', tone: 'muted' }
    ]))
    expect(rows.map(r => [r.src, r.windowH, r.progress])).toEqual([['codex', 168, 55], ['claude', 5, 32], ['claude', null, null]])
    const reset = new Date(NOW.getTime() + 2.5 * 3600e3)
    expect(elapsedShare(reset, 5, NOW)).toBeCloseTo(50)
  })

  it('reports source health independently on each panel and groups sources used by the timeline', () => {
    const marks = sourceMarks({ date: '', errors: [], order: ['schedule', 'week', 'podcast', 'mail'], sections: {
      schedule: sec('schedule', []), week: sec('week', [], { status: 'error', error: 'exit 1' }),
      podcast: sec('podcast', []), mail: sec('mail', [])
    } })
    expect(marks.get('schedule')?.map(m => [m.key, m.bad])).toEqual([['gcal', false], ['podcast', false]])
    expect(marks.get('week')?.[0]).toMatchObject({ key: 'gcal', bad: true })
    expect(marks.get('week')?.[0]?.title).toContain('exit 1')
    expect(marks.get('mail')?.[0]).toMatchObject({ key: 'gmail', bad: false })
  })
})

describe('time axis', () => {
  it('puts events, due tasks and resets in order, skipping other days and date-only dues', () => {
    const evs = events({ provider: 'google', live: true, unplaced: [], events: [
      { title: 'b', start: '2026-11-30T14:00:00', end: '2026-11-30T15:00:00', all_day: false },
      { title: 'a', start: '2026-11-30T09:30:00', end: '2026-11-30T10:20:00', all_day: false, done: true },
      { title: 'tomorrow', start: '2026-12-01T09:00:00', end: '2026-12-01T10:00:00', all_day: false },
      { title: 'allday', start: '2026-11-30T00:00:00', end: '2026-12-01T00:00:00', all_day: true }
    ] })
    const rows = todayAxis(evs, [
      { id: '1', title: 'due', status: 'Inbox', due: '2026-11-30T15:00:00+09:00', due_has_time: true, priority: 1, done: false },
      { id: '2', title: 'dateonly', status: 'Inbox', due: '2026-11-30', due_has_time: false, priority: null, done: false }
    ], [], NOW)
    expect(rows.map(r => r.title)).toEqual(['a', 'b', 'due'])
    expect(rows[0]).toMatchObject({ kind: 'event', done: true })
  })

  it('labels dues: soon, overdue, date-only', () => {
    expect(dueText(new Date(2026, 10, 30, 11, 30), false, NOW)).toEqual({ text: '11:30', cls: 'is-soon' })
    expect(dueText(new Date(2026, 10, 30, 9, 0), false, NOW).cls).toBe('is-over')
    expect(dueText(new Date(2026, 10, 30), false, NOW, false)).toEqual({ text: 'Today', cls: '' })
    expect(dueText(new Date(2026, 10, 29), false, NOW, false)).toEqual({ text: 'Yesterday · overdue', cls: 'is-over' })
  })
})
