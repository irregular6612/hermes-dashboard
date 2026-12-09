/** 미디어: video/podcast notes (media-v1) as a board by Reading-Status. Moving a card rewrites only that note's
 *  Reading-Status value, as a list (backend checks the file hash); clicking opens the note in the reader. */
import { useState } from 'react'

import { type CenterView, ViewSeg } from '../graph/view'
import { rt } from '../runtime'
import { S } from '../i18n'
import { Notice } from './common'

export interface MediaItem {
  id: string
  title: string
  status: 'todo' | 'doing' | 'done'
  speaker: string
  channel: string
  published: string
  duration: string
  comment: string
  topics: string[]
  url: string
  quality: string
  hash: string
}

export interface MediaApi {
  folder: string
  columns: { id: MediaItem['status']; label: string }[]
  items: MediaItem[]
}

/** Status colour key per column (same palette as the task board). */
export const MEDIA_ST: Record<string, string> = { todo: 'inbox', doing: 'doing', done: 'done' }

/** "01:18:09" → "1:18:09", "00:42:10" → "42:10". */
export function shortDuration(d: string): string {
  return d.replace(/^00:/, '').replace(/^0(\d)/, '$1')
}

function MediaCard({ m, onOpen, onDragStart }: { m: MediaItem; onOpen: () => void; onDragStart: (e: React.DragEvent) => void }) {
  const who = [m.speaker, m.channel].filter(Boolean).join(' · ')
  const facts = [m.duration && shortDuration(m.duration), m.published].filter(Boolean).join(' · ')
  return (
    <li className={`hd-card hd-card--st hd-st-edge--${MEDIA_ST[m.status]}${m.status === 'done' ? ' is-done' : ''}`} data-id={m.id} draggable onDragStart={onDragStart}>
      <button className="hd-card__main" onClick={onOpen} title={S.openNoteTitle} type="button">
        <span className="hd-card__title">{m.title}</span>
        {who ? <span className="hd-media__who">{who}</span> : null}
        {facts ? <span className="hd-media__facts">{facts}</span> : null}
        {m.comment ? <span className="hd-media__comment">{m.comment}</span> : null}
        {m.topics.length ? (
          <span className="hd-media__topics">{m.topics.slice(0, 4).map(t => <span className="hd-badge" key={t}>{t}</span>)}</span>
        ) : null}
      </button>
      <span className="hd-media__foot">
        {m.quality === 'review' ? <span className="hd-badge hd-badge--warn" title="quality-status: review">{S.needsReview}</span> : null}
        {m.url ? (
          <a className="hd-link" href={m.url} onClick={e => { e.preventDefault(); rt.openExternal(m.url) }} title={m.url}>{S.openVideo}</a>
        ) : null}
      </span>
    </li>
  )
}

export function MediaBoard({ data, loading, error, view, onView, onMove, onOpen, onRefresh }: {
  data?: MediaApi
  loading?: boolean
  error?: string
  view: CenterView
  onView: (v: CenterView) => void
  onMove: (item: MediaItem, status: MediaItem['status']) => void
  onOpen: (item: MediaItem) => void
  onRefresh: () => void
}) {
  const [over, setOver] = useState<string | null>(null)
  const items = data?.items ?? []
  const columns = data?.columns ?? S.mediaColumns
  return (
    <section aria-label={S.mediaNotes} className="hd-board hd-media">
      <div className="hd-board__head">
        <h2>{S.media}</h2>
        <ViewSeg onView={onView} view={view} />
        <span className="hd-sec__meta">
          <b>{items.length}</b>{S.mediaCount(data?.folder ?? 'Media')}
        </span>
        <button aria-label={S.refreshMedia} className="hd-iconbtn" onClick={onRefresh} title={S.refresh} type="button">
          <svg className="hd-ui" viewBox="0 0 16 16"><path d="M13.2 8a5.2 5.2 0 1 1-1.5-3.7" /><path d="M12.2 1.9v2.7H9.5" /></svg>
        </button>
      </div>
      {error ? <div className="hd-board__empty"><Notice tone="bad">{error}</Notice></div> : null}
      {loading && !data ? <div className="hd-board__empty"><p className="hd-note">{S.loading}</p></div> : null}
      <div className="hd-board__cols hd-media__cols">
        {columns.map(col => {
          const cards = items.filter(m => m.status === col.id)
          return (
            <div
              className={`hd-col-b${over === col.id ? ' is-over' : ''}`}
              key={col.id}
              onDragLeave={e => e.currentTarget === e.target && setOver(null)}
              onDragOver={e => { e.preventDefault(); setOver(col.id) }}
              onDrop={e => {
                e.preventDefault()
                setOver(null)
                const m = items.find(x => x.id === e.dataTransfer.getData('text/hd-media'))
                if (m && m.status !== col.id) onMove(m, col.id)
              }}
            >
              <header className={`hd-col-b__head hd-st-top--${MEDIA_ST[col.id]}`}>
                <i className={`hd-st hd-st--${MEDIA_ST[col.id]}`} />
                <h3>{col.label}</h3>
                <span>{cards.length}</span>
              </header>
              <ul className="hd-col-b__cards">
                {cards.map(m => (
                  <MediaCard
                    key={m.id}
                    m={m}
                    onDragStart={e => { e.dataTransfer.setData('text/hd-media', m.id); e.dataTransfer.effectAllowed = 'move' }}
                    onOpen={() => onOpen(m)}
                  />
                ))}
                {!cards.length && data ? <li className="hd-note hd-media__empty">{S.empty}</li> : null}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
