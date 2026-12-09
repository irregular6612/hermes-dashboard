/** Note text → markdown that renders without touching the network or the page's HTML. */
import { S } from './i18n'

export function stripFrontmatter(text: string): string {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
}

/** Obsidian-isms and anything that would load a remote resource become plain text or in-page links:
 *  - [[target#h|label]] → [label](#hd/target)   (the reader follows these inside the graph)
 *  - ![[X.base]] (an embedded table) → a link like [[X.base]]
 *  - ![[file.png]] and ![alt](http…) → a short text marker (no image request)
 *  - raw HTML tags are dropped */
export function toSafeMarkdown(text: string): string {
  let md = stripFrontmatter(text)
  md = md.replace(/!\[\[([^\]\n]+)\]\]/g, (_m, t: string) => {
    const name = t.split('|')[0]!.split('#')[0]!.trim()
    // an embedded Obsidian base (a table of notes) opens in the reader like a link
    if (/\.base$/i.test(name)) return `[▦ ${name.split('/').pop()!.replace(/\.base$/i, '')}](#hd/${encodeURIComponent(name)})`
    return `*${S.attachment(name.split('/').pop() ?? name)}*`
  })
  md = md.replace(/!\[([^\]\n]*)\]\(([^)\s]+)[^)]*\)/g, (_m, alt: string, url: string) => `*${S.picture(alt || (url.split('/').pop() ?? url))}*`)
  md = md.replace(/\[\[([^\]\n]+)\]\]/g, (_m, raw: string) => {
    const [target = '', label] = raw.split('|')
    const name = target.split('#')[0]!.trim()
    const shown = (label ?? target).trim().replace(/[[\]]/g, '')
    return name ? `[${shown}](#hd/${encodeURIComponent(name)})` : shown
  })
  md = md.replace(/<\/?[a-zA-Z][^>\n]*>/g, '')
  return md
}

/** Where a clicked link goes. */
export function linkAction(href: string): { kind: 'note'; target: string } | { kind: 'external'; url: string } | { kind: 'none' } {
  if (href.startsWith('#hd/')) return { kind: 'note', target: decodeURIComponent(href.slice(4)) }
  if (/^https?:\/\//i.test(href)) return { kind: 'external', url: href }
  return { kind: 'none' }
}
