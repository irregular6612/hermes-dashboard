/** The parts of `@hermes/plugin-sdk` this plugin uses (the real module is supplied by Hermes Desktop). */
declare module '@hermes/plugin-sdk' {
  import type { ReactNode } from 'react'

  export interface PluginStorage {
    get<T>(key: string, fallback: T): T
    remove(key: string): void
    set(key: string, value: unknown): void
  }

  export interface PluginRestOptions {
    body?: unknown
    method?: string
    timeoutMs?: number
  }

  export interface Contribution {
    area: string
    data?: unknown
    id: string
    order?: number
    render?: () => ReactNode
  }

  export interface PluginContext {
    onDispose: (fn: () => void) => void
    os?: { openExternal?: (url: string) => Promise<boolean> }
    registerMany: (contributions: Contribution[]) => () => void
    rest: <T>(path: string, opts?: PluginRestOptions) => Promise<T>
    storage: PluginStorage
  }

  export interface HermesPlugin {
    description?: string
    id: string
    name?: string
    register: (ctx: PluginContext) => void
  }

  export const ROUTES_AREA: string
  export const SIDEBAR_NAV_AREA: string
  export const PALETTE_AREA: string

  export const host: { navigate: (path: string) => void }

  export const queryClient: { invalidateQueries: (filter: { queryKey: unknown[] }) => Promise<void> }

  export function useQuery<T>(options: {
    queryKey: unknown[]
    queryFn: () => Promise<T>
    refetchInterval?: number
    staleTime?: number
    enabled?: boolean
  }): { data: T | undefined; error: unknown; isError: boolean; isLoading: boolean; dataUpdatedAt: number; refetch: () => Promise<unknown> }

  export function useTheme(): { resolvedMode: 'dark' | 'light' }

  export function Streamdown(props: {
    children?: string
    className?: string
    /** Replace how markdown elements render (react-markdown style), e.g. `a`. */
    components?: Record<string, (props: { href?: string; children?: ReactNode }) => ReactNode>
  }): ReactNode
}
