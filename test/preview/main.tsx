import { createRoot } from 'react-dom/client'

import { DashboardPage } from '../../src/app'
import { setRuntime } from '../../src/runtime'
import { installStyles } from '../../src/styles'

declare const FIXTURES: Record<string, unknown>

installStyles()
const qs = new URLSearchParams(location.search)
// ?lang=ko shows the Korean page; English is the default. /today names the language, as the backend does.
const lang = qs.get('lang') === 'ko' ? 'ko' : 'en'
const store = new Map<string, unknown>([['view', qs.get('view') ?? 'brain'], ['theme', qs.get('theme') ?? 'dark'], ['language', lang]])
setRuntime({
  rest: async <T,>(path: string, opts?: { method?: string; body?: unknown }): Promise<T> => {
    const key = path.split('?')[0]!.replace(/^\//, '').replace(/^todos\/[^/]+\/body$/, 'todos/body') + (path.includes('view=wiki') ? ':wiki' : '')
    if (key === 'people/unlock') return { token: 't', ttl_s: 600 } as T
    if (key === 'today') return { ...(FIXTURES.today as object), language: lang } as T
    if (key in FIXTURES) return FIXTURES[key] as T
    throw new Error(`{"detail":{"code":"preview","message":"preview has no ${key}"}}`)
  },
  storage: { get: (k, f) => (store.has(k) ? store.get(k) : f) as never, set: (k, v) => void store.set(k, v), remove: k => void store.delete(k) }
})
document.body.style.margin = '0'
document.body.style.height = '100vh'
const root = document.createElement('div')
root.style.height = '100vh'
document.body.append(root)
createRoot(root).render(<div className="hd-root"><DashboardPage /></div>)
