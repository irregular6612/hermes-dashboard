import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { type MediaApi, MediaBoard, shortDuration } from './components/media'

const data: MediaApi = { folder: 'Media', columns: [{ id: 'todo', label: '볼 것' }, { id: 'doing', label: '보는 중' }, { id: 'done', label: '본 것' }],
  items: [{ id: 'Media/Talk', title: 'Talk', status: 'todo', speaker: 'Josh', channel: 'Yale', published: '2022-03-15', duration: '01:18:09',
    comment: '요약', topics: ['a', 'b', 'c', 'd', 'e'], url: 'https://www.youtube.com/watch?v=x', quality: 'review', hash: 'h' }] }

describe('media board', () => {
  it('shows the card facts, at most 4 topics and the review badge', () => {
    const { container } = render(<MediaBoard data={data} onMove={() => undefined} onOpen={() => undefined} onRefresh={() => undefined} onView={() => undefined} view="media" />)
    expect(container.querySelector('[data-id="Media/Talk"]')!.className).toContain('hd-st-edge--inbox')
    expect(screen.getByText('Josh · Yale')).toBeTruthy()
    expect(screen.getByText('1:18:09 · 2022-03-15')).toBeTruthy()
    expect(container.querySelectorAll('.hd-media__topics .hd-badge')).toHaveLength(4)
    expect(screen.getByText('Needs review')).toBeTruthy()
    expect(screen.getByText('Open video ↗').getAttribute('href')).toBe('https://www.youtube.com/watch?v=x')
  })

  it('dropping on another column moves the card; clicking opens it', () => {
    const onMove = vi.fn()
    const onOpen = vi.fn()
    const { container } = render(<MediaBoard data={data} onMove={onMove} onOpen={onOpen} onRefresh={() => undefined} onView={() => undefined} view="media" />)
    const store: Record<string, string> = {}
    const dataTransfer = { setData: (k: string, v: string) => { store[k] = v }, getData: (k: string) => store[k] ?? '', effectAllowed: '' }
    fireEvent.dragStart(container.querySelector('[data-id="Media/Talk"]')!, { dataTransfer })
    const cols = container.querySelectorAll('.hd-col-b')
    fireEvent.drop(cols[0]!, { dataTransfer })
    expect(onMove).not.toHaveBeenCalled()                 // same column
    fireEvent.drop(cols[2]!, { dataTransfer })
    expect(onMove).toHaveBeenCalledWith(data.items[0], 'done')
    fireEvent.click(screen.getByText('Talk'))
    expect(onOpen).toHaveBeenCalledWith(data.items[0])
  })

  it('shortens durations', () => {
    expect(shortDuration('01:18:09')).toBe('1:18:09')
    expect(shortDuration('00:42:10')).toBe('42:10')
  })
})
