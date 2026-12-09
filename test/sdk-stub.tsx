/** Test stand-in for `@hermes/plugin-sdk`: just what this plugin imports. */
import type { ReactNode } from 'react'

export const ROUTES_AREA = 'routes'
export const SIDEBAR_NAV_AREA = 'sidebar.nav'
export const PALETTE_AREA = 'palette'
export const host = { navigate: () => undefined }
export const queryClient = { invalidateQueries: async () => undefined }
export const useQuery = () => ({ data: undefined, error: null, isError: false, isLoading: true, dataUpdatedAt: 0, refetch: async () => undefined })
export const useTheme = () => ({ resolvedMode: 'dark' as const })
type A = (p: { href?: string; children?: ReactNode }) => ReactNode
/** Like the host: [label](href) becomes components.a when given, else a <button> (the host's link-safety default). */
export function Streamdown({ children, components }: { children?: string; components?: { a?: A } }): ReactNode {
  const parts = (children ?? '').split(/(\[[^\]]*\]\([^)]*\))/)
  return (
    <div data-testid="markdown">
      {parts.map((s, i) => {
        const m = /^\[([^\]]*)\]\(([^)]*)\)$/.exec(s)
        if (!m) return s
        const A = components?.a
        return A ? <A href={m[2]} key={i}>{m[1]}</A> : <button key={i} type="button">{m[1]}</button>
      })}
    </div>
  )
}
