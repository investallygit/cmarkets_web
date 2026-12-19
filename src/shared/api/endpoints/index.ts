/**
 * Every endpoint of CMarket.Api the front end calls, one file per controller folder of the API
 * (CMarket.Api/Controllers/{Area}), each with its route table and its calls. The entities' hooks
 * call these; only src/shared/api sends requests. ROUTE_TABLES is checked against the API's
 * OpenAPI document (openapi-routes.txt) and against the mock's handlers.
 */
import { adminRoutes } from './admin'
import { alertsRoutes } from './alerts'
import { analysisRoutes } from './analysis'
import { authRoutes } from './auth'
import { adminBackupRoutes } from './backups'
import { bondsRoutes } from './bonds'
import { chartsRoutes } from './charts'
import { contentRoutes } from './content'
import { dataAdminRoutes, financialEntryRoutes } from './dataAdmin'
import type { RouteTable } from './define'
import { devToolsRoutes } from './devTools'
import { etfsRoutes } from './etfs'
import { exportsRoutes } from './exports'
import { adminLegalRoutes, legalRoutes } from './legal'
import { marketRoutes } from './market'
import { meRoutes } from './me'
import { messagingRoutes } from './messaging'
import { networkRoutes } from './network'
import { optimizerRoutes } from './optimizer'
import { organizationRoutes } from './organization'
import { portfoliosRoutes } from './portfolios'
import { postTradeRoutes } from './postTrade'
import { providerRoutes } from './provider'
import { researchRoutes } from './research'
import { rfqRoutes } from './rfq'
import { securitiesRoutes } from './securities'
import { subscriptionsRoutes } from './subscriptions'
import { adminSvtComplianceRoutes, adminSvtReportRoutes, svtRoutes } from './svt'
import { walletsRoutes } from './wallets'
import { watchlistsRoutes } from './watchlists'

export {
  adminApi,
  adminRoutes,
  type AccountQuery,
  type AuditQuery,
  type NewsQueueQuery,
  type PayoutQuery,
  type StatementItemsSort,
} from './admin'
export { alertsApi, alertsRoutes } from './alerts'
export { analysisApi, analysisRoutes, type FinancialsQuery } from './analysis'
export { authApi, authRoutes } from './auth'
export { adminBackupRoutes, backupsApi } from './backups'
export {
  bondsApi,
  bondsRoutes,
  type AuctionQuery,
  type AuctionRatesQuery,
  type AuctionSummaryQuery,
  type PriceYieldQuery,
  type YieldCurveQuery,
} from './bonds'
export { chartsApi, chartsRoutes } from './charts'
export {
  contentApi,
  contentRoutes,
  type CalendarRange,
  type DocumentFilters,
  type NewsFilters,
  type Page,
} from './content'
export {
  dataAdminApi,
  dataAdminRoutes,
  financialEntryApi,
  financialEntryRoutes,
  type ImportQuery,
  type UploadInput,
} from './dataAdmin'
export { devToolsApi, devToolsRoutes, type DemoAccountsDto, type SentCodeQuery } from './devTools'
export { etfsApi, etfsRoutes, type EtfHistoryQuery } from './etfs'
export { exportsApi, exportsRoutes } from './exports'
export { adminLegalRoutes, legalApi, legalRoutes } from './legal'
export { marketApi, marketRoutes, type HistoryRange } from './market'
export { meApi, meRoutes } from './me'
export { messagingApi, messagingRoutes } from './messaging'
export { networkApi, networkRoutes } from './network'
export { optimizerApi, optimizerRoutes } from './optimizer'
export { organizationApi, organizationRoutes } from './organization'
export { backtestsApi, portfoliosApi, portfoliosRoutes, type PerformanceQuery } from './portfolios'
export { postTradeApi, postTradeRoutes } from './postTrade'
export { adminSvtComplianceRoutes, adminSvtReportRoutes, svtApi, svtRoutes } from './svt'
export { providerApi, providerRoutes, type ProviderNewsQuery } from './provider'
export { researchApi, researchRoutes, type LibraryFilters, type PublicationStep } from './research'
export {
  rfqApi,
  rfqRoutes,
  type RfqAgreementQuery,
  type RfqBoardQuery,
  type RfqOrgQuery,
  type RfqScope,
  type SvtApprovalsQuery,
} from './rfq'
export { securitiesApi, securitiesRoutes, type SecurityFilters } from './securities'
export { subscriptionsApi, subscriptionsRoutes } from './subscriptions'
export { walletsApi, walletsRoutes } from './wallets'
export { watchlistsApi, watchlistsRoutes } from './watchlists'

export {
  answer,
  fillPath,
  route,
  send,
  sendBlob,
  sendBytes,
  sendForm,
  type CallOptions,
  type Method,
  type Route,
  type RouteTable,
} from './define'

/** The route table of each area, by the name of its controller folder. */
export const ROUTE_TABLES: Readonly<Record<string, RouteTable>> = {
  Admin: {
    ...adminRoutes,
    ...adminBackupRoutes,
    ...adminLegalRoutes,
    ...adminSvtComplianceRoutes,
    ...adminSvtReportRoutes,
  },
  Alerts: alertsRoutes,
  Analysis: analysisRoutes,
  Auth: authRoutes,
  Bonds: bondsRoutes,
  Charts: chartsRoutes,
  Content: { ...contentRoutes, ...legalRoutes },
  DataAdmin: { ...dataAdminRoutes, ...financialEntryRoutes },
  DevTools: devToolsRoutes,
  Etfs: etfsRoutes,
  Exports: exportsRoutes,
  Market: marketRoutes,
  Me: meRoutes,
  Messaging: messagingRoutes,
  Network: networkRoutes,
  Optimizer: optimizerRoutes,
  Organization: organizationRoutes,
  Portfolios: portfoliosRoutes,
  PostTrade: postTradeRoutes,
  Provider: providerRoutes,
  Research: researchRoutes,
  Rfq: rfqRoutes,
  Securities: securitiesRoutes,
  Subscriptions: subscriptionsRoutes,
  Svt: svtRoutes,
  Wallets: walletsRoutes,
  Watchlists: watchlistsRoutes,
}
