import type {
  ComparisonItemDto,
  FinancialSourceDto,
  FinancialsDto,
  FinancialsStatement,
  IndicatorDto,
  IndicatorType,
  LiquidityBondsDto,
  LiquidityEquitiesDto,
  LiquidityExitDto,
  LiquidityExitInput,
  LiquidityPeriod,
  LiquiditySessionsDto,
  LiquiditySummaryDto,
  RatiosDto,
  SavedBondScreenDto,
  SavedBondScreenInputDto,
  SavedEtfScreenDto,
  SavedEtfScreenInputDto,
  SavedScreenDto,
  SavedScreenInputDto,
  ScreenerRequestDto,
  ScreenerResultDto,
  SecuritySummaryDto,
  StatementModel,
  StatementPeriod,
} from '../contracts'
import { answer, route, send, sendBlob } from './define'
import type { HistoryRange } from './market'

/** GET /securities/{id}/financials: what the FA statements panel asks. */
export interface FinancialsQuery {
  statement: FinancialsStatement
  period: StatementPeriod
  years: number
  published?: boolean
  version?: string | null
  /** The template asked; the issuer's when left out (a bank's for the Bank sector). */
  model?: StatementModel
}

/**
 * CMarket.Api/Controllers/Analysis: the fundamentals of a security, the peer comparison, the
 * screener and its saved screens, the technical indicators.
 */
export const analysisRoutes = {
  financials: route('GET', '/securities/{id}/financials', answer<FinancialsDto>()),
  financialSource: route('GET', '/securities/{id}/financials/source', answer<FinancialSourceDto>()),
  financialReport: route('GET', '/securities/{id}/financials/reports/{reportId}', answer<Blob>()),
  summary: route('GET', '/securities/{id}/summary', answer<SecuritySummaryDto>()),
  ratios: route('GET', '/securities/{id}/ratios', answer<RatiosDto>()),
  compare: route('GET', '/analysis/compare', answer<ComparisonItemDto[]>()),
  screener: route('POST', '/analysis/screener', answer<ScreenerResultDto>()),
  screens: route('GET', '/analysis/screens', answer<SavedScreenDto[]>()),
  saveScreen: route('POST', '/analysis/screens', answer<SavedScreenDto>()),
  deleteScreen: route('DELETE', '/analysis/screens/{id}'),
  bondScreens: route('GET', '/analysis/bond-screens', answer<SavedBondScreenDto[]>()),
  saveBondScreen: route('POST', '/analysis/bond-screens', answer<SavedBondScreenDto>()),
  deleteBondScreen: route('DELETE', '/analysis/bond-screens/{id}'),
  etfScreens: route('GET', '/analysis/etf-screens', answer<SavedEtfScreenDto[]>()),
  saveEtfScreen: route('POST', '/analysis/etf-screens', answer<SavedEtfScreenDto>()),
  deleteEtfScreen: route('DELETE', '/analysis/etf-screens/{id}'),
  indicator: route('GET', '/indicators/{securityId}', answer<IndicatorDto>()),
  liquiditySummary: route('GET', '/liquidity/summary', answer<LiquiditySummaryDto>()),
  liquidityEquities: route('GET', '/liquidity/equities', answer<LiquidityEquitiesDto>()),
  liquidityBonds: route('GET', '/liquidity/bonds', answer<LiquidityBondsDto>()),
  liquiditySessions: route('GET', '/liquidity/{id}/sessions', answer<LiquiditySessionsDto>()),
  liquidityExit: route('POST', '/liquidity/exit', answer<LiquidityExitDto>()),
}

const periodOf = (months: LiquidityPeriod) => `${months}m`

export const analysisApi = {
  /**
   * A statement or the ratios over the last years or half-years (screen 36): adjusted ◆ unless
   * `published`; `version` puts an earlier version of a year in its column.
   */
  financials: (id: string, query: FinancialsQuery, signal?: AbortSignal) =>
    send(analysisRoutes.financials, {
      params: { id },
      query: {
        statement: query.statement,
        period: query.period === 'halfYear' ? 'half' : 'annual',
        years: query.years,
        published: query.published || undefined,
        version: query.version ?? undefined,
        model: query.model,
      },
      signal,
    }),
  /** Where the figures come from: the latest year's audit, its report, the next accounts. */
  financialSource: (id: string, signal?: AbortSignal) =>
    send(analysisRoutes.financialSource, { params: { id }, signal }),
  /** The audited report's PDF (the Data source's link). */
  financialReport: (id: string, reportId: string) =>
    sendBlob(analysisRoutes.financialReport, { params: { id, reportId } }),
  /** The FA header at the last fixing price. */
  summary: (id: string, signal?: AbortSignal) =>
    send(analysisRoutes.summary, { params: { id }, signal }),
  /** An equity's ratios and its sector's averages; a bank's with its bank ratios and thresholds. */
  ratios: (id: string, signal?: AbortSignal, model?: StatementModel) =>
    send(analysisRoutes.ratios, { params: { id }, query: { model }, signal }),
  /** The ratios of a peer group. */
  compare: (ids: readonly string[], signal?: AbortSignal) =>
    send(analysisRoutes.compare, { query: { ids: ids.join(',') }, signal }),
  /** Every listed bank's latest year of the bank model (screen 37's comparison). */
  listedBanks: (signal?: AbortSignal) =>
    send(analysisRoutes.compare, { query: { model: 'bank' }, signal }),
  /** Runs a screen: reads data, changes nothing. */
  screener: (request: ScreenerRequestDto, signal?: AbortSignal) =>
    send(analysisRoutes.screener, { body: request, signal }),
  screens: (signal?: AbortSignal) => send(analysisRoutes.screens, { signal }),
  saveScreen: (input: SavedScreenInputDto) => send(analysisRoutes.saveScreen, { body: input }),
  deleteScreen: (id: string) => send(analysisRoutes.deleteScreen, { params: { id } }),
  /** BS's saved screens. */
  bondScreens: (signal?: AbortSignal) => send(analysisRoutes.bondScreens, { signal }),
  saveBondScreen: (input: SavedBondScreenInputDto) =>
    send(analysisRoutes.saveBondScreen, { body: input }),
  deleteBondScreen: (id: string) => send(analysisRoutes.deleteBondScreen, { params: { id } }),
  /** ETFS's saved screens. */
  etfScreens: (signal?: AbortSignal) => send(analysisRoutes.etfScreens, { signal }),
  saveEtfScreen: (input: SavedEtfScreenInputDto) =>
    send(analysisRoutes.saveEtfScreen, { body: input }),
  deleteEtfScreen: (id: string) => send(analysisRoutes.deleteEtfScreen, { params: { id } }),
  /** A technical indicator over a chart period, computed by the server. */
  indicator: (
    securityId: string,
    indicator: { type: IndicatorType; period: number },
    range: HistoryRange,
    signal?: AbortSignal,
  ) =>
    send(analysisRoutes.indicator, {
      params: { securityId },
      query: { ...indicator, ...range },
      signal,
    }),
  /** LIQ's indicators over 1, 3 or 12 months (screen 38). */
  liquiditySummary: (months: LiquidityPeriod, signal?: AbortSignal) =>
    send(analysisRoutes.liquiditySummary, { query: { period: periodOf(months) }, signal }),
  /** BVMAC's shares by score. */
  liquidityEquities: (months: LiquidityPeriod, signal?: AbortSignal) =>
    send(analysisRoutes.liquidityEquities, { query: { period: periodOf(months) }, signal }),
  /** The government securities traded on the RFQ and BVMAC's bonds by score. */
  liquidityBonds: (months: LiquidityPeriod, signal?: AbortSignal) =>
    send(analysisRoutes.liquidityBonds, { query: { period: periodOf(months) }, signal }),
  /** A security's value traded over its last sessions. */
  liquiditySessions: (id: string, sessions: number, signal?: AbortSignal) =>
    send(analysisRoutes.liquiditySessions, { params: { id }, query: { n: sessions }, signal }),
  /** The exit calculator: reads data, changes nothing. */
  liquidityExit: (input: LiquidityExitInput, signal?: AbortSignal) =>
    send(analysisRoutes.liquidityExit, { body: input, signal }),
}
