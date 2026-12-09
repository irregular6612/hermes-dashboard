/** Small pure helpers shared by the views. */
import { S } from './i18n'

export const pad2 = (n: number): string => String(n).padStart(2, '0')
export const hm = (d: Date): string => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
export const sameDay = (a: Date, b: Date): boolean => a.toDateString() === b.toDateString()

export const dayDiff = (a: Date, b: Date): number =>
  Math.round(
    (new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime() - new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()) /
      864e5
  )

/** "3h 18m", "48m" (in the page's language) */
export function span(mins: number): string {
  mins = Math.max(0, Math.round(mins))
  return S.span(Math.floor(mins / 60), mins % 60)
}

export function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)
}

export function parseTime(value: unknown): Date | null {
  if (typeof value !== 'string' || !value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export const MONO_TINTS = ['#86aad4', '#86bd9b', '#d4ad6c', '#d2919a', '#aca3d6', '#9aa0a6']

/** A stable tint for a name's first-letter tile. */
export function monoTint(name: string): string {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + (ch.codePointAt(0) ?? 0)) >>> 0
  return MONO_TINTS[hash % MONO_TINTS.length] as string
}

/** The backend's error detail ({code, message}) out of whatever the REST door threw. */
export function errInfo(e: unknown): { code: string; message: string } {
  const raw = String((e as { message?: string })?.message ?? e ?? '')
  const pick = (key: string): string | null => {
    const m = new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`).exec(raw)
    if (!m) return null
    try {
      return JSON.parse(`"${m[1]}"`) as string
    } catch {
      return m[1] ?? null
    }
  }
  return { code: pick('code') ?? '', message: pick('message') ?? raw.slice(0, 300) }
}
