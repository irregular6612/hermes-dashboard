import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Board } from './components/board'
import { groupBlocks, TaskBody } from './components/task-body'
import { statusKey, type TodosApi } from './model'
import { setRuntime } from './runtime'

describe('status colours', () => {
  it('maps the five statuses, unknown to other', () => {
    expect(['Inbox', 'Next Action', 'Not started', 'In progress', 'Completed', 'Waiting'].map(statusKey))
      .toEqual(['inbox', 'next', 'todo', 'doing', 'done', 'other'])
  })
})

describe('task body', () => {
  it('groups list items', () => {
    const b = (id: string, type: string) => ({ id, type, text: id })
    const g = groupBlocks([b('a', 'bulleted_list_item'), b('b', 'bulleted_list_item'), b('c', 'paragraph'), b('d', 'numbered_list_item')])
    expect(g.map(x => ('list' in x ? `${x.list}:${x.items.length}` : x.type))).toEqual(['ul:2', 'paragraph', 'ol:1'])
  })

  it('a page with only unsupported blocks is read-only with a link out', async () => {
    setRuntime({ rest: (async () => ({ id: 't', text: '⟦편집 불가 · 이미지 · 00000001⟧', editable: false, only_unsupported: true,
      blocks: [{ id: '1', type: 'unsupported', text: '', label: '이미지' }] })) as never })
    render(<TaskBody pageUrl="https://www.notion.so/x" taskId="t" />)
    expect(await screen.findByText('Block that cannot be edited here · 이미지')).toBeTruthy()
    expect(screen.queryByText('Edit body')).toBeNull()
    expect(screen.getAllByText('Open in Notion')[0]!.getAttribute('href')).toBe('https://www.notion.so/x')
  })
})

describe('board delete', () => {
  const data: TodosApi = { provider: 'notion', connected: true, columns: ['Inbox', 'Completed'], projects: [],
    items: [{ id: 't1', title: '버릴 일', status: 'Inbox', due: null, priority: null, done: false }] }

  it('context menu → built-in confirm → remove', async () => {
    setRuntime({ rest: (async () => ({ id: 't1', text: '', editable: true, only_unsupported: false, blocks: [] })) as never })
    const api = { add: vi.fn(), update: vi.fn(), remove: vi.fn(async () => undefined) }
    const { container } = render(<Board api={api} data={data} now={new Date()} onRefresh={() => undefined} onView={() => undefined} view="board" />)
    const card = container.querySelector('[data-id="t1"]')!
    expect(card.className).toContain('hd-st-edge--inbox')
    fireEvent.contextMenu(card, { clientX: 10, clientY: 10 })
    fireEvent.click(screen.getByText('Delete…'))
    expect(api.remove).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog').textContent).toContain('버릴 일')
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Delete' })) })
    expect(api.remove).toHaveBeenCalledWith('t1', '버릴 일')
  })

  it('editor delete asks first', async () => {
    setRuntime({ rest: (async () => ({ id: 't1', text: '', editable: true, only_unsupported: false, blocks: [] })) as never })
    const api = { add: vi.fn(), update: vi.fn(), remove: vi.fn(async () => undefined) }
    render(<Board api={api} data={data} now={new Date()} onRefresh={() => undefined} onView={() => undefined} view="board" />)
    fireEvent.click(screen.getByText('버릴 일'))
    await screen.findByText('The body is empty.')
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(api.remove).not.toHaveBeenCalled()
    const dialog = screen.getByRole('alertdialog')
    await act(async () => { fireEvent.click(dialog.querySelector('.hd-btn--danger-solid')!) })
    expect(api.remove).toHaveBeenCalledWith('t1', '버릴 일')
  })
})
