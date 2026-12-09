/**
 * Dashboard: the Today page for Hermes Desktop (replaces day-panel's page).
 *
 * Every number comes from this plugin's backend (dashboard/plugin_api.py at /api/plugins/hermes-dashboard/).
 * The page makes no network request of its own: no fonts, favicons or remote images. Source text is
 * rendered as text; note markdown goes through toSafeMarkdown first.
 */
import { host, type HermesPlugin, PALETTE_AREA, ROUTES_AREA, SIDEBAR_NAV_AREA } from '@hermes/plugin-sdk'

import { DashboardPage } from './app'
import { PLUGIN_ID, setRuntime } from './runtime'
import { installStyles } from './styles'

const PATH = '/dashboard'

const plugin: HermesPlugin = {
  id: PLUGIN_ID,
  name: 'Dashboard',
  description: 'Today: schedule, a Notion task board, a knowledge graph over your notes with a reader, media notes and Today sections.',
  register(ctx) {
    ctx.onDispose(installStyles())
    setRuntime({
      rest: ctx.rest,
      storage: ctx.storage,
      openExternal: url => {
        if (/^https?:\/\//i.test(url)) void ctx.os?.openExternal?.(url)
      }
    })
    ctx.registerMany([
      {
        id: 'page',
        area: ROUTES_AREA,
        data: { path: PATH, dock: 'right' },
        render: () => <div className="hd-root"><DashboardPage /></div>
      },
      { id: 'nav', area: SIDEBAR_NAV_AREA, order: 59, data: { codicon: 'dashboard', label: 'Dashboard', path: PATH } },
      {
        id: 'open',
        area: PALETTE_AREA,
        data: { id: `${PLUGIN_ID}.open`, label: 'Dashboard: Open', keywords: ['today', 'dashboard', 'graph', 'board', 'todo'], run: () => host.navigate(PATH) }
      }
    ])
  }
}

export default plugin
