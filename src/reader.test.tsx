import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { BaseView } from './components/base-view'
import { Reader } from './components/reader'
import { setRuntime } from './runtime'

const TEXT = '---\ntemplate-id: media-v1\nTopic: a, b\n---\n# T\nbody\n'
const FM = { present: true, raw: 'template-id: media-v1\nTopic: a, b\n', entries: [{ key: 'template-id', value: 'media-v1' }, { key: 'Topic', value: 'a, b' }], error: null }

function runtime() {
  const calls: { path: string; body?: unknown }[] = []
  const store = new Map<string, unknown>()
  setRuntime({
    rest: (async (path: string, opts?: { body?: unknown }) => {
      calls.push({ path, body: opts?.body })
      if (path.startsWith('/note?')) return { title: 'T', text: TEXT, hash: 'h', label: '논문 위키', fm: FM }
      if (path === '/note/edit') return { text: TEXT, base: 'h', fm: FM }
      if (path === '/note/save') return { saved: true }
      throw new Error('?')
    }) as never,
    storage: { get: (k, f) => (store.has(k) ? store.get(k) : f) as never, set: (k, v) => void store.set(k, v), remove: () => undefined }
  })
  return { calls, store }
}

describe('reader 속성', () => {
  it('is closed by default, remembers open per kind, edits YAML and body in one save', async () => {
    const { calls, store } = runtime()
    render(<Reader note={{ view: 'wiki', id: 'Media/T', slot: 'papers', kind: 'media' }} onClose={() => undefined} onFollow={() => undefined} />)
    const toggle = await screen.findByText('Properties (2)')
    expect(screen.queryByText('media-v1')).toBeNull()
    fireEvent.click(toggle)
    expect(screen.getByText('media-v1')).toBeTruthy()
    expect(store.get('fmOpen')).toEqual({ media: true })
    const [header, inFm] = screen.getAllByRole('button', { name: 'Edit' })
    expect(inFm!.className).toContain('hd-link')
    await act(async () => { fireEvent.click(header!) })                // body editor
    await act(async () => { fireEvent.click(inFm!) })                  // 속성 editor, same session
    const yaml = screen.getByLabelText('Edit properties (YAML)') as HTMLTextAreaElement
    fireEvent.change(yaml, { target: { value: 'template-id: media-v2\nTopic: a, b\n' } })
    expect(screen.getByText(/keys a skill manages/).textContent).toContain('template-id')
    fireEvent.change(screen.getByLabelText('Edit body'), { target: { value: '# T\nnew body\n' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save' })) })
    const save = calls.find(c => c.path === '/note/save')!.body as { text: string }
    expect(save.text).toBe('---\ntemplate-id: media-v2\nTopic: a, b\n---\n# T\nnew body\n')
    expect(calls.filter(c => c.path === '/note/save')).toHaveLength(1)
  })

  it('shows the server YAML error inline', async () => {
    runtime()
    setRuntime({
      rest: vi.fn(async (path: string) => {
        if (path.startsWith('/note?')) return { title: 'T', text: '# no fm\n', hash: 'h', label: '논문 위키', fm: { present: false, raw: '', entries: [], error: null } }
        if (path === '/note/edit') return { text: '# no fm\n', base: 'h' }
        throw new Error('{"detail":{"code":"bad_frontmatter","message":"YAML로 읽을 수 없습니다: x"}}')
      }) as never
    })
    render(<Reader note={{ view: 'wiki', id: 'AI/N', slot: 'concepts' }} onClose={() => undefined} onFollow={() => undefined} />)
    fireEvent.click(await screen.findByText('No properties'))
    await act(async () => { fireEvent.click(screen.getByText('Add')) })
    fireEvent.change(screen.getByLabelText('Edit properties (YAML)'), { target: { value: 'k: [x' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save' })) })
    expect(screen.getByRole('alert').textContent).toContain('YAML로 읽을 수 없습니다')
  })
})

describe('reader links', () => {
  it('follows a [[wikilink]] in place and offers back', async () => {
    setRuntime({
      rest: (async () => ({ title: 'A', text: '# A\nsee [[Attention Is All You Need|the paper]]\n', hash: 'h', label: '논문 위키', fm: { present: false, raw: '', entries: [], error: null } })) as never,
      storage: { get: (_k, f) => f as never, set: () => undefined, remove: () => undefined }
    })
    const follow = vi.fn()
    const back = vi.fn()
    const { rerender } = render(<Reader note={{ view: 'wiki', id: 'AI/A', slot: 'papers' }} onClose={() => undefined} onFollow={follow} />)
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
    fireEvent.click(await screen.findByText('the paper'))
    expect(follow).toHaveBeenCalledWith('Attention Is All You Need')
    rerender(<Reader note={{ view: 'wiki', id: 'AI/A', slot: 'papers' }} onBack={back} onClose={() => undefined} onFollow={follow} />)
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    fireEvent.keyDown(document, { key: '[', metaKey: true })
    expect(back).toHaveBeenCalledTimes(2)
  })
})

describe('base view', () => {
  it('shows the table; the name opens the note, [[links]] in cells and 속성 are followed', async () => {
    const asked: string[] = []
    setRuntime({
      rest: (async (path: string) => {
        asked.push(path)
        return {
          name: 'Agents.base', error: null,
          views: [{ name: 'Table', total: 1, columns: [{ key: 'file.name', label: '이름' }, { key: 'note.linked-bases', label: 'linked-bases' }, { key: 'note.Year', label: 'Year' }],
            rows: [{ id: 'AI/Papers/P1', name: 'P1', cells: ['P1', ['[[XAI.base]]'], 2024] }] }]
        }
      }) as never,
      storage: { get: (_k, f) => f as never, set: () => undefined, remove: () => undefined }
    })
    const follow = vi.fn()
    render(<BaseView note={{ view: 'wiki', id: 'Agents.base', slot: 'concepts', kind: 'base' }} onClose={() => undefined} onFollow={follow} />)
    fireEvent.click(await screen.findByRole('button', { name: 'P1' }))
    fireEvent.click(screen.getByRole('button', { name: 'XAI.base' }))
    expect(follow.mock.calls).toEqual([['AI/Papers/P1'], ['XAI.base']])
    expect(screen.getByText('2024')).toBeTruthy()
    expect(asked).toEqual(['/base?name=Agents.base'])
  })

  it('makes [[links]] in 속성 values clickable', async () => {
    setRuntime({
      rest: (async () => ({ title: 'A', text: 'x', hash: 'h', label: '논문 위키',
        fm: { present: true, raw: '', entries: [{ key: 'linked-bases', value: ['[[Agents.base]]'] }], error: null } })) as never,
      storage: { get: (_k, f) => (_k === 'fmOpen' ? { wiki: true } : f) as never, set: () => undefined, remove: () => undefined }
    })
    const follow = vi.fn()
    render(<Reader note={{ view: 'wiki', id: 'AI/A', slot: 'papers' }} onClose={() => undefined} onFollow={follow} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Agents.base' }))
    expect(follow).toHaveBeenCalledWith('Agents.base')
  })
})
