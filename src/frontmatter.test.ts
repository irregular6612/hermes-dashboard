import { describe, expect, it } from 'vitest'

import { rawKeys, replaceBody, replaceFm, splitFm } from './frontmatter'

const DOC = '---\ntype: concept\ntags: [a, b]\n---\n# T\n\nbody ---\n---\nafter\n'

describe('frontmatter', () => {
  it('splits exactly', () => {
    const p = splitFm(DOC)
    expect(p.present).toBe(true)
    expect(p.open + p.inner + p.close + p.body).toBe(DOC)
    expect(p.inner).toBe('type: concept\ntags: [a, b]\n')
  })
  it('replaces the block or the body only, LF and CRLF', () => {
    const body = splitFm(DOC).body
    expect(replaceFm(DOC, 'type: note')).toBe(`---\ntype: note\n---\n${body}`)
    expect(replaceBody(DOC, 'new body\n')).toBe('---\ntype: concept\ntags: [a, b]\n---\nnew body\n')
    const crlf = DOC.replace(/\n/g, '\r\n')
    expect(replaceFm(crlf, 'k: v').endsWith(splitFm(crlf).body)).toBe(true)
    expect(replaceFm(crlf, 'k: v').startsWith('---\r\nk: v\r\n---\r\n')).toBe(true)
    expect(replaceFm(DOC, splitFm(DOC).inner)).toBe(DOC)
  })
  it('adds a block to a note without one; both edits compose', () => {
    expect(splitFm('# x\n---\ny').present).toBe(false)
    expect(replaceFm('# x\n', 'type: note')).toBe('---\ntype: note\n---\n# x\n')
    expect(replaceBody(replaceFm(DOC, 'a: 1'), 'B')).toBe('---\na: 1\n---\nB')
  })
  it('lists raw keys for warnings', () => {
    expect(rawKeys('template-id: media-v1\n  nested: x\nquality-status: review\n- item\n')).toEqual(['template-id', 'quality-status'])
  })
})
