/** Service marks as inline SVG (simplified, not brand logos) and first-letter tiles. No network. */
import { S } from './i18n'
import { monoTint } from './util'

const ring = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`

interface Mark {
  label: string
  tint?: string
  p?: string
  f?: string
  mono?: string
}

export const ICONS: Record<string, Mark> = {
  claude: { label: 'Claude', tint: '#c98a6b', p: 'M8 2.8v2.4M8 10.8v2.4M2.8 8h2.4M10.8 8h2.4M4.3 4.3 6 6M10 10l1.7 1.7M11.7 4.3 10 6M6 10l-1.7 1.7' },
  codex: { label: 'Codex', tint: '#7fa39a', p: 'M8 2.6l4.7 2.7v5.4L8 13.4l-4.7-2.7V5.3zM6.7 6.5 8.4 8 6.7 9.5M9.1 9.6h1.3' },
  gmail: { label: 'Mail', tint: '#c9736b', p: 'M2.8 4.5h10.4v7H2.8zM3 4.8 8 8.9l5-4.1' },
  gcal: { label: 'Calendar', tint: '#6f95c9', p: 'M3.2 4.2h9.6v8.4H3.2zM3.2 6.8h9.6M5.7 3v2.2M10.3 3v2.2', f: 'M9 8.8h2v2H9z' },
  github: { label: 'GitHub', tint: '#9aa0a6', p: `M5 5.7v4.6M11 7.5c0 2.4-6 .9-6 3${ring(5, 4.3, 1.3)}${ring(5, 11.7, 1.3)}${ring(11, 6.1, 1.3)}` },
  hermes: { label: 'Hermes automatic jobs', tint: '#8fb1d9', mono: 'H' },
  todo: { label: 'Tasks', p: 'M3.6 8.3l2.9 2.9 6-6.4' },
  study: { label: 'Study', p: 'M8 4.7C6.6 3.8 4.8 3.6 3 4v7.6c1.8-.4 3.6-.2 5 .7 1.4-.9 3.2-1.1 5-.7V4c-1.8-.4-3.6-.2-5 .7zM8 4.7v7.6' },
  podcast: { label: 'Podcast', p: 'M3.6 9.6V8a4.4 4.4 0 0 1 8.8 0v1.6M3.6 9.3h1.5v3.2H3.6zM10.9 9.3h1.5v3.2h-1.5z' }
}

export function Icon({ name, bad, title }: { name: string; bad?: boolean; title?: string }) {
  if (name.startsWith('mono:')) return <Monogram name={name.slice(5)} bad={bad} title={title} />
  const ic = ICONS[name] ?? { label: name, mono: [...name][0] ?? '?' }
  const label = title ?? S.icon[name] ?? ic.label
  return (
    <span
      aria-label={label}
      className={`hd-ic${ic.mono ? ' hd-ic--mono' : ''}${bad ? ' is-bad' : ''}`}
      role="img"
      style={ic.tint ? ({ '--ic': ic.tint } as React.CSSProperties) : undefined}
      title={label}
    >
      {ic.mono ?? (
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <path d={ic.p} />
          {ic.f ? <path className="f" d={ic.f} /> : null}
        </svg>
      )}
    </span>
  )
}

export function Monogram({ name, bad, title }: { name: string; bad?: boolean; title?: string }) {
  return (
    <span
      aria-hidden={title ? undefined : true}
      className={`hd-ic hd-ic--mono${bad ? ' is-bad' : ''}`}
      role={title ? 'img' : undefined}
      style={{ '--ic': monoTint(name) } as React.CSSProperties}
      title={title}
    >
      {[...name.trim()][0] ?? '?'}
    </span>
  )
}

export const LockGlyph = () => (
  <svg className="hd-ui" viewBox="0 0 16 16">
    <path d="M4.4 7.3h7.2v5.5H4.4zM5.9 7.3V5.5a2.1 2.1 0 0 1 4.2 0v1.8" />
  </svg>
)
