import { describe, expect, it } from 'vitest'

import { DEFAULT_ORDER, deckColumns, move, nudge, placed, resizeDeck } from './layout'

const ids = [...DEFAULT_ORDER.left, ...DEFAULT_ORDER.deck, ...DEFAULT_ORDER.right]

describe('layout', () => {
  it('papers and concepts sit side by side in the deck by default', () => {
    expect(placed(undefined, ids).deck).toEqual(['brain', 'papers', 'concepts', 'books', 'chores'])
  })
  it('keeps a saved order, drops panels that are gone and puts new ones where they belong', () => {
    const saved = { left: ['week', 'dday', 'gone'], deck: ['chores', 'brain'], right: ['timeline', 'gone2'] }
    const got = placed(saved, [...ids, 'x:extra'])
    expect(got.left).toEqual(['week', 'dday'])
    expect(got.deck).toEqual(['chores', 'brain', 'papers', 'concepts', 'books'])
    expect(got.right).toEqual(['timeline', 'todo', 'mail', 'x:extra'])
  })
  it('moves a panel across columns and before another, or to the end', () => {
    const o = placed(undefined, ids)
    expect(move(o, 'mail', 'left', 'dday').left).toEqual(['mail', 'dday', 'timeline', 'week'])
    expect(move(o, 'mail', 'left', 'dday').right).not.toContain('mail')
    expect(move(o, 'brain', 'deck', null).deck).toEqual(['papers', 'concepts', 'books', 'chores', 'brain'])
  })
  it('nudges inside a column and stops at the ends', () => {
    const o = placed(undefined, ids)
    expect(nudge(o, 'timeline', -1).left).toEqual(['timeline', 'dday', 'week'])
    expect(nudge(o, 'dday', -1)).toBe(o)
  })
  it('resizing two deck columns trades width between them only', () => {
    const w = resizeDeck({}, 'papers', 'concepts', 200, 200, 50)
    expect(w.papers! / w.concepts!).toBeCloseTo(250 / 150)
    expect(w.papers! + w.concepts!).toBeCloseTo(1.8)
    expect(resizeDeck({}, 'papers', 'concepts', 200, 200, 500).concepts).toBeGreaterThan(0)
    expect(deckColumns(['brain', 'papers'], {})).toBe('minmax(0, 1.150fr) minmax(0, 0.900fr)')
  })
})
