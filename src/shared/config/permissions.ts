import type { AccountType, Permission } from '@/shared/api/contracts'
import type { TranslationKey } from '@/shared/i18n'

/** The rows of the permission matrix, grouped as in spec section 12. */
export const PERMISSION_GROUPS: readonly {
  id: string
  label: TranslationKey
  permissions: readonly Permission[]
}[] = [
  {
    id: 'market',
    label: 'permissions.groups.market',
    permissions: ['market:read', 'market:realtime', 'market:intraday'],
  },
  {
    id: 'analysis',
    label: 'permissions.groups.analysis',
    permissions: ['analysis:read', 'analysis:export', 'analysis:save'],
  },
  {
    id: 'portfolios',
    label: 'permissions.groups.portfolios',
    permissions: [
      'portfolios:read',
      'portfolios:write',
      'portfolios:reports',
      'portfolios:optimize',
      'alerts:write',
    ],
  },
  {
    id: 'research',
    label: 'permissions.groups.research',
    permissions: ['research:read', 'research:buy', 'publications:write', 'publications:earnings'],
  },
  {
    id: 'network',
    label: 'permissions.groups.network',
    permissions: ['directory:list', 'directory:profile', 'messages:write'],
  },
  {
    id: 'news',
    label: 'permissions.groups.news',
    permissions: ['news:write', 'news:stats', 'news:moderate', 'news:payments'],
  },
  // The RFQ of the fourth version (ROADMAP decision 18): taken away while it is off (decision 24).
  {
    id: 'rfq',
    label: 'permissions.groups.rfq',
    permissions: ['rfq:trade', 'svt:approve', 'rfq:read', 'rfq:report'],
  },
  {
    id: 'data',
    label: 'permissions.groups.data',
    permissions: ['data:import', 'content:publish', 'descriptions:write'],
  },
  {
    id: 'admin',
    label: 'permissions.groups.admin',
    permissions: [
      'users:manage',
      'subscriptions:manage',
      'moderation:manage',
      'settings:manage',
      'payouts:manage',
      'audit:read',
      'payments:manage',
    ],
  },
]

export const PERMISSION_LABELS: Record<Permission, TranslationKey> = {
  'market:read': 'permissions.labels.marketRead',
  'market:realtime': 'permissions.labels.marketRealtime',
  'market:intraday': 'permissions.labels.marketIntraday',
  'analysis:read': 'permissions.labels.analysisRead',
  'analysis:export': 'permissions.labels.analysisExport',
  'analysis:save': 'permissions.labels.analysisSave',
  'portfolios:read': 'permissions.labels.portfoliosRead',
  'portfolios:write': 'permissions.labels.portfoliosWrite',
  'portfolios:reports': 'permissions.labels.portfoliosReports',
  'portfolios:optimize': 'permissions.labels.portfoliosOptimize',
  'alerts:write': 'permissions.labels.alertsWrite',
  'research:read': 'permissions.labels.researchRead',
  'research:buy': 'permissions.labels.researchBuy',
  'publications:write': 'permissions.labels.publicationsWrite',
  'publications:earnings': 'permissions.labels.publicationsEarnings',
  'directory:list': 'permissions.labels.directoryList',
  'directory:profile': 'permissions.labels.directoryProfile',
  'messages:write': 'permissions.labels.messagesWrite',
  'news:write': 'permissions.labels.newsWrite',
  'news:stats': 'permissions.labels.newsStats',
  'news:moderate': 'permissions.labels.newsModerate',
  'news:payments': 'permissions.labels.newsPayments',
  'data:import': 'permissions.labels.dataImport',
  'content:publish': 'permissions.labels.contentPublish',
  'descriptions:write': 'permissions.labels.descriptionsWrite',
  'users:manage': 'permissions.labels.usersManage',
  'subscriptions:manage': 'permissions.labels.subscriptionsManage',
  'moderation:manage': 'permissions.labels.moderationManage',
  'settings:manage': 'permissions.labels.settingsManage',
  'audit:read': 'permissions.labels.auditRead',
  'payouts:manage': 'permissions.labels.payoutsManage',
  'rfq:trade': 'permissions.labels.rfqTrade',
  'svt:approve': 'permissions.labels.svtApprove',
  'rfq:read': 'permissions.labels.rfqRead',
  'rfq:report': 'permissions.labels.rfqReport',
  'payments:manage': 'permissions.labels.paymentsManage',
  'posttrade:read': 'permissions.labels.postTradeRead',
  'posttrade:write': 'permissions.labels.postTradeWrite',
  'limits:write': 'permissions.labels.limitsWrite',
}

/**
 * The keys of the 11 entries every Trader opens (spec section 12, seventh version: "Full menu for
 * all traders"), locked on the Trader role as CMarket.Api locks them (ROADMAP decision 62).
 */
export const TRADER_MENU_PERMISSIONS: readonly Permission[] = [
  'market:read',
  'analysis:read',
  'portfolios:read',
  'portfolios:write',
  'alerts:write',
  'research:read',
  'directory:list',
  'messages:write',
  'rfq:trade',
  'rfq:read',
]

/**
 * Why a role keeps a key whatever the Admin ticks, or null: the Admin keeps the settings, without
 * which nobody could give a permission back; the Trader the keys of its menu.
 */
export function lockedPermissionReason(
  role: AccountType,
  permission: Permission,
): TranslationKey | null {
  if (role === 'admin' && permission === 'settings:manage') return 'permissions.locked'
  if (role === 'trader' && TRADER_MENU_PERMISSIONS.includes(permission))
    return 'permissions.traderMenu'
  return null
}
