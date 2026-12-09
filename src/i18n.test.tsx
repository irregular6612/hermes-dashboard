import { render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { ConceptsMeter } from './components/deck'
import { MarkStrip } from './graph/view'
import { language, setLanguage, TABLES } from './i18n'
import { toSafeMarkdown } from './markdown'
import { dueText } from './model'
import { span } from './util'

/** Every key path in a table: nested maps are walked, arrays and functions are leaves. */
function keyPaths(o: object, at = ''): string[] {
  return Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? keyPaths(v as object, `${at}${k}.`) : [`${at}${k}`])
}

describe('i18n', () => {
  afterEach(() => setLanguage('en'))

  it('English and Korean have the same keys, with the same kind of value', () => {
    expect(keyPaths(TABLES.ko).sort()).toEqual(keyPaths(TABLES.en).sort())
    for (const k of Object.keys(TABLES.en) as (keyof typeof TABLES.en)[]) {
      expect(typeof TABLES.ko[k], k).toBe(typeof TABLES.en[k])
      if (Array.isArray(TABLES.en[k])) expect((TABLES.ko[k] as unknown[]).length, k).toBe((TABLES.en[k] as unknown[]).length)
    }
  })

  it('is English by default', () => {
    expect(language()).toBe('en')
    expect(span(198)).toBe('3h 18m')
  })

  it('renders Korean after setLanguage("ko")', () => {
    setLanguage('ko')
    expect(language()).toBe('ko')
    const now = new Date(2026, 10, 30, 12)
    expect(dueText(new Date(2026, 10, 29), false, now, false)).toEqual({ text: '어제 지남', cls: 'is-over' })
    expect(span(198)).toBe('3시간 18분')
    expect(toSafeMarkdown('![[fig.webp]]')).toBe('*(첨부: fig.webp)*')
    const strip = render(<MarkStrip counts={[1, 1, 1, 0]} mark={null} onMark={() => {}} />)
    expect(strip.getByRole('group', { name: '읽은 상태별 보기' }).textContent).toContain('검수 중')
    strip.unmount()
    const cm = render(<ConceptsMeter c={{ done: 2, doing: 1, total: 9, domains: [], recent: [] }} now={now} />)
    expect(cm.getByText('개념 노트 검수')).toBeTruthy()
    expect(cm.container.textContent).toContain('/ 9개')
    cm.unmount()
    setLanguage('en')
    expect(dueText(new Date(2026, 10, 29), false, now, false).text).toBe('Yesterday · overdue')
  })
})
