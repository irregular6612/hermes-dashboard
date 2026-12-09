/** Browser preview stand-in for `@hermes/plugin-sdk` (scripts/preview.mjs). Not shipped. */
import { type ReactNode, useEffect, useState } from 'react'

export const ROUTES_AREA = 'routes'
export const SIDEBAR_NAV_AREA = 'sidebar.nav'
export const PALETTE_AREA = 'palette'
export const host = { navigate: () => undefined }
const listeners = new Set<() => void>()
export const queryClient = { invalidateQueries: async () => listeners.forEach(fn => fn()) }
export function useQuery<T>({ queryKey, queryFn, enabled = true }: { queryKey: unknown[]; queryFn: () => Promise<T>; enabled?: boolean }) {
  const key = JSON.stringify(queryKey) // like the real client: a new key fetches again
  const [state, set] = useState<{ data?: T; error: unknown; at: number }>({ error: null, at: 0 })
  useEffect(() => {
    if (!enabled) return
    const run = () => queryFn().then(data => set({ data, error: null, at: Date.now() }), error => set(s => ({ ...s, error })))
    run()
    listeners.add(run)
    return () => void listeners.delete(run)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, key])
  return { data: state.data, error: state.error, isError: !!state.error, isLoading: !state.data && !state.error, dataUpdatedAt: state.at, refetch: async () => undefined }
}
export const useTheme = () => ({ resolvedMode: (new URLSearchParams(location.search).get('theme') ?? 'dark') as 'dark' | 'light' })
export function Streamdown({ children }: { children?: string }): ReactNode {
  return <pre style={{ whiteSpace: 'pre-wrap', font: 'inherit' }}>{children}</pre>
}
