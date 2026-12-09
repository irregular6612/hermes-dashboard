/** Frontmatter split/replace that keeps every other character (same rule as the backend's notes.py):
 *  a block starts at the very first line `---` and ends at the next line `---`. */

export interface FmParts {
  present: boolean
  open: string
  inner: string
  close: string
  body: string
  eol: string
}

export function splitFm(text: string): FmParts {
  const m = /^---[ \t]*(\r?\n)/.exec(text)
  const none = { present: false, open: '', inner: '', close: '', body: text, eol: text.includes('\r\n') ? '\r\n' : '\n' }
  if (!m) return none
  const re = /^---[ \t]*(\r?\n|$)/gm
  re.lastIndex = m[0].length
  const c = re.exec(text)
  if (!c) return none
  return { present: true, open: m[0], inner: text.slice(m[0].length, c.index), close: c[0], body: text.slice(c.index + c[0].length), eol: m[1]! }
}

/** *text* with only the frontmatter block replaced (added at the top when there is none). */
export function replaceFm(text: string, inner: string): string {
  const p = splitFm(text)
  const block = inner && !inner.endsWith('\n') ? inner + p.eol : inner
  return p.present ? p.open + block + p.close + p.body : `---${p.eol}${block}---${p.eol}${text}`
}

/** *text* with only the body (everything after the frontmatter) replaced. */
export function replaceBody(text: string, body: string): string {
  const p = splitFm(text)
  return p.present ? p.open + p.inner + p.close + body : body
}

/** Keys of a raw block, in order (top-level `key:` lines only; for warnings, not for parsing). */
export function rawKeys(inner: string): string[] {
  return [...inner.matchAll(/^([^\s#:'"-][^:\n]*?):(?:\s|$)/gm)].map(m => m[1]!.trim())
}

export const MACHINE_KEYS = ['template-id', 'source-coverage', 'quality-status']
