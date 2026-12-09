/** What register(ctx) hands the views: the plugin's REST door, its storage and the OS opener. */
import type { PluginRestOptions, PluginStorage } from '@hermes/plugin-sdk'

export const PLUGIN_ID = 'hermes-dashboard'

type Rest = <T>(path: string, opts?: PluginRestOptions) => Promise<T>

const memory = new Map<string, unknown>()

export const rt: { rest: Rest; storage: PluginStorage; openExternal: (url: string) => void } = {
  rest: () => Promise.reject(new Error('not registered')),
  storage: {
    get: <T,>(key: string, fallback: T): T => (memory.has(key) ? (memory.get(key) as T) : fallback),
    set: (key: string, value: unknown) => void memory.set(key, value),
    remove: (key: string) => void memory.delete(key)
  },
  openExternal: () => undefined
}

export function setRuntime(next: Partial<typeof rt>): void {
  Object.assign(rt, next)
}
