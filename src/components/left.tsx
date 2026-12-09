/** Left column (time, now → later) and the day ruler in the top bar. */
import { useState } from 'react'

import { Icon } from '../icons'
import { type AxisRow, type CalendarApi, type CalEvent, type Dday, type Item, type StudyBlock } from '../model'
import { S } from '../i18n'
import { dayDiff, hm, pad2, sameDay, span } from '../util'
import { Notice, Sec } from './common'

const posOf = (t: Date, now: Date, START: number, END: number) =>
  Math.max(0, Math.min(1, (t.getHours() + t.getMinutes() / 60 + (sameDay(t, now) ? 0 : 24) - START) / (END - START))) * 100

export function DayRuler({ rows, now }: { rows: AxisRow[]; now: Date }) {
  const START = 6
  const END = 24
  const pos = (t: Date) => posOf(t, now, START, END)
  const ticks = []
  for (let hr = START; hr <= END; hr += 3) {
    const left = ((hr - START) / (END - START)) * 100
    ticks.push(<i className="hd-ruler__tick" key={`t${hr}`} style={{ left: `${left}%` }} />)
    ticks.push(<span className="hd-ruler__label" key={`l${hr}`} style={{ left: `${left}%` }}>{pad2(hr)}</span>)
  }
  return (
    <div aria-label={S.rulerLabel} className="hd-ruler" role="img">
      <div className="hd-ruler__axis" />
      {ticks}
      {rows.map((r, i) =>
        r.kind === 'event' ? (
          <i
            className={`hd-ruler__event ${r.end <= now || r.done ? 'is-past' : r.time <= now ? 'is-now' : ''}`}
            key={i}
            style={{ left: `${pos(r.time)}%`, width: `${pos(r.end) - pos(r.time)}%` }}
            title={`${hm(r.time)}–${hm(r.end)} ${r.title}`}
          />
        ) : (
          <i className={`hd-ruler__mark${r.time <= now ? ' is-past' : ''}`} key={i} style={{ left: `${pos(r.time)}%` }} title={`${hm(r.time)} ${r.label} · ${r.title}`} />
        )
      )}
      <i className={`hd-ruler__now${pos(now) > 88 ? ' is-flip' : ''}`} data-label={S.now} style={{ left: `${pos(now)}%` }} />
    </div>
  )
}

const Rail = ({ children }: { children?: React.ReactNode }) => (
  <span className="hd-tl__rail">
    <i className="hd-tl__dot" />
    {children}
  </span>
)
const Src = ({ name }: { name?: string }) => <span className="hd-tl__src">{name ? <Icon name={name} /> : null}</span>

/** 오늘 일정: events, TODO due times and usage resets on one axis, then study and listening. */
export function Timeline({ rows, now, unplaced, study, podcast, notice }: {
  rows: AxisRow[]
  now: Date
  unplaced: Item[]
  study: StudyBlock[]
  podcast: { title: string; detail: string } | null
  notice?: string | null
}) {
  const [open, setOpen] = useState<number | null>(null)
  const evs = rows.filter((r): r is Extract<AxisRow, { kind: 'event' }> => r.kind === 'event')
  const left = evs.filter(e => e.end > now && !e.done).length
  const running = evs.find(e => e.time <= now && e.end > now && !e.done)
  const next = evs.find(e => e.time > now && !e.done)
  const items: React.ReactNode[] = []
  let gapDone = !!running
  rows.forEach((r, i) => {
    if (!gapDone && r.time > now) {
      gapDone = true
      items.push(
        <li className="hd-tl__row hd-tl__row--gap" key="gap">
          <time className="hd-tl__time">{hm(now)}</time>
          <Rail />
          <div className="hd-tl__body">{next ? S.nowNext(span((next.time.getTime() - now.getTime()) / 6e4)) : S.now}</div>
          <span />
        </li>
      )
    }
    if (r.kind === 'mark') {
      items.push(
        <li className={`hd-tl__row hd-tl__row--mark${r.time <= now ? ' is-past' : ''}`} key={i}>
          <time className="hd-tl__time">{hm(r.time)}</time>
          <Rail />
          <div className="hd-tl__body">
            <em>{r.label}</em>
            <span>{r.title}</span>
          </div>
          <Src name={r.src} />
        </li>
      )
      return
    }
    const state = r.end <= now || r.done ? 'is-past' : r === running ? 'is-now' : r === next ? 'is-next' : ''
    const pct = r === running ? (now.getTime() - r.time.getTime()) / (r.end.getTime() - r.time.getTime()) : 0
    items.push(
      <li className={`hd-tl__row ${state}`} key={i}>
        <time className="hd-tl__time" dateTime={r.time.toISOString()}>{hm(r.time)}</time>
        <Rail>
          {r === running ? (
            <>
              <i className="hd-tl__fill" style={{ height: `calc((100% - 12px) * ${pct})` }} />
              <i className="hd-tl__caret" style={{ top: `calc(12px + (100% - 12px) * ${pct})` }} />
            </>
          ) : null}
        </Rail>
        <div className="hd-tl__body">
          <div className="hd-tl__title">{r.done ? `✓ ${r.title}` : r.title}</div>
          {state !== 'is-past' ? <div className="hd-tl__detail">{[S.until(hm(r.end)), r.detail].filter(Boolean).join(' · ')}</div> : null}
          {r === running ? <div className="hd-tl__live">{S.left(span((r.end.getTime() - now.getTime()) / 6e4))}</div> : null}
        </div>
        <Src name={r.src} />
      </li>
    )
  })
  if (!gapDone && rows.length) {
    items.push(
      <li className="hd-tl__row hd-tl__row--gap" key="gap-end">
        <time className="hd-tl__time">{hm(now)}</time>
        <Rail />
        <div className="hd-tl__body">{S.nowNothingLeft}</div>
        <span />
      </li>
    )
  }
  unplaced.forEach((u, i) =>
    items.push(
      <li className="hd-tl__row hd-tl__row--loose" key={`u${i}`}>
        <span className="hd-tl__time">{S.noTime}</span>
        <Rail />
        <div className="hd-tl__body">
          <span className={u.tone === 'muted' ? 'hd-dim' : undefined}>{u.title}</span>
        </div>
        <Src name="gcal" />
      </li>
    )
  )
  study.forEach((b, i) =>
    items.push(
      <li className="hd-tl__row hd-tl__row--loose" key={`s${i}`}>
        <span className="hd-tl__time">{i === 0 ? S.study : ''}</span>
        <Rail />
        <div className="hd-tl__stack">
          <button aria-expanded={open === i} className="hd-tl__body hd-tl__more" disabled={!b.lines.length} onClick={() => setOpen(open === i ? null : i)} title={b.lines.join('\n')} type="button">
            <span>{b.title}</span>
            <span>{b.minutes}</span>
          </button>
          {open === i ? (
            <ul className="hd-tl__lines">
              {b.lines.map((l, j) => <li key={j}>{l}</li>)}
            </ul>
          ) : null}
        </div>
        <Src name="study" />
      </li>
    )
  )
  if (podcast) {
    items.push(
      <li className="hd-tl__row hd-tl__row--loose" key="podcast">
        <span className="hd-tl__time">{S.listen}</span>
        <Rail />
        <div className="hd-tl__body">
          <span>{podcast.title}</span>
          <span>{podcast.detail}</span>
        </div>
        <Src name="podcast" />
      </li>
    )
  }
  return (
    <Sec id="schedule" meta={<><b>{S.countLeft(left)}</b>{S.leftWord}</>} title={S.todayTitle}>
      {notice ? <Notice tone="quiet">{notice}</Notice> : null}
      {items.length ? <ol className="hd-tl">{items}</ol> : <p className="hd-note hd-empty">{S.nothingToday}</p>}
    </Sec>
  )
}

export function WeekList({ evs, unplaced, now }: { evs: CalEvent[]; unplaced: CalendarApi['unplaced']; now: Date }) {
  const upcoming = evs.filter(e => dayDiff(e.start, now) > 0)
  let last: Date | null = null
  return (
    <Sec className="hd-week" id="week" meta={<b>{S.count(upcoming.length)}</b>} title={S.weekTitle}>
      <ul>
        {upcoming.map((it, i) => {
          const newDay = !last || !sameDay(last, it.start)
          const row = (
            <li className={`hd-row${newDay && last ? ' is-newday' : ''}`} key={i}>
              <span className="hd-week__day">
                {newDay ? (
                  <>
                    {S.days[it.start.getDay()]}
                    <small>{it.start.getDate()}</small>
                  </>
                ) : null}
              </span>
              <time className="hd-row__time">{it.allDay ? S.allDay : hm(it.start)}</time>
              <div className="hd-row__main">
                <div className="hd-row__title">{it.title}</div>
                <div className="hd-row__detail">{it.detail}</div>
              </div>
              <Icon name={it.src} />
            </li>
          )
          last = it.start
          return row
        })}
      </ul>
      {unplaced.length ? (
        <ul className="hd-plain">
          {unplaced.map((u, i) => <li className={u.tone === 'muted' ? 'hd-dim' : undefined} key={i}>{u.title}</li>)}
        </ul>
      ) : null}
      {!upcoming.length && !unplaced.length ? <p className="hd-note hd-empty">{S.nothingThisWeek}</p> : null}
    </Sec>
  )
}

export function DdayHorizon({ dated, undated, now, windowDays = 90 }: { dated: Dday[]; undated: Item[]; now: Date; windowDays?: number }) {
  const W = windowDays
  const day = (n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n)
  const kids: React.ReactNode[] = [
    <div className="hd-hz__axis" key="axis" />,
    <span className="hd-hz__label hd-hz__label--edge" key="today" style={{ left: 0 }}>{S.today}</span>
  ]
  for (let n = 1; n <= W; n++) {
    if (day(n).getDate() === 1) {
      kids.push(<i className="hd-hz__tick" key={`t${n}`} style={{ left: `${(n / W) * 100}%` }} />)
      if (n > 8) kids.push(<span className="hd-hz__label" key={`l${n}`} style={{ left: `${(n / W) * 100}%` }}>{S.month(day(n))}</span>)
    }
  }
  for (const it of dated.filter(d => d.days <= W)) {
    const near = it.days <= 30 ? ' is-near' : ''
    const left = { left: `${(it.days / W) * 100}%` }
    kids.push(<span className={`hd-hz__num${near}`} key={`n${it.title}`} style={left}>{it.days}</span>)
    kids.push(<i className={`hd-hz__dot${near}`} key={`d${it.title}`} style={left} title={`${it.title} D-${it.days}`} />)
  }
  return (
    <Sec className="hd-dday" id="dday" meta={S.nextDays(W)} title={S.ddayTitle}>
      <div aria-label={dated.map(i => S.daysLeft(i.title, i.days)).join(', ')} className="hd-hz" role="img">{kids}</div>
      <ul>
        {dated.map((it, i) => {
          const when = day(it.days)
          return (
            <li className="hd-row" key={i}>
              <span className={`hd-dday__d${it.days <= 30 ? ' is-near' : ''}`}>D-{it.days}</span>
              <div className="hd-row__title" title={it.title}>{it.title}</div>
              <time className="hd-row__time">{S.ddayDate(when)}</time>
            </li>
          )
        })}
      </ul>
      {undated.length ? (
        <ul className="hd-plain">
          {undated.map((u, i) => <li className={u.tone === 'muted' ? 'hd-dim' : undefined} key={i}>{u.title}</li>)}
        </ul>
      ) : null}
    </Sec>
  )
}
