// BT (screen 39, seventh version; ROADMAP step 78 and decision 75): CMarket.Api's
// Controllers/Portfolios/BacktestsController. An allocation of ETFs, BVMAC securities and CMarket
// indices tested month by month on their history (spec section 14.9), run by a job;
// BacktestCompleted tells its author. Months are written yyyy-MM; rates in percent.

/** The five strategies of the settings. */
export type BacktestStrategy = 'fixed' | 'riskParity' | 'momentum' | 'trend' | 'coreSatellite'

export type BacktestRebalancing = 'monthly' | 'quarterly' | 'annual'

export type BacktestStatus = 'queued' | 'running' | 'done' | 'failed'

/** An ETF of ETFS, a BVMAC security, a CMarket index (OTA CEMAC among them); the cash of a result. */
export type BacktestHoldingKind = 'etf' | 'security' | 'index' | 'cash'

/** The calculation currencies: XAF by default. */
export type BacktestCurrency = 'XAF' | 'EUR' | 'USD'

/** A month as the contracts write it: 2014-01. */
export type BacktestMonth = string

/** A holding of a backtest. */
export interface BacktestHoldingDto {
  kind: BacktestHoldingKind
  /** The security's id, or the index's code (OTA-CEMAC). */
  id: string
  code: string
  name: string
  currency: string
  /** An ETF's benchmark, a share's sector; null for an index. */
  detail: string | null
  weightPct: number
}

/** A value series' figures: percents, the Sharpe ratio, the deepest fall's months (their last days). */
export interface BacktestIndicatorsDto {
  annualReturnPct: number
  volatilityPct: number
  sharpe: number | null
  maxDrawdownPct: number
  /** Months from the peak before the deepest fall back to its level; null while not reached. */
  recoveryMonths: number | null
  /** Base 100. */
  finalValue: number
  drawdownPeak: string | null
  drawdownTrough: string | null
  recoveredOn: string | null
}

export interface BacktestResultsDto {
  strategy: BacktestIndicatorsDto
  benchmark: BacktestIndicatorsDto
  /** The test period's, when the period is split into training and test. */
  testStrategy: BacktestIndicatorsDto | null
  testBenchmark: BacktestIndicatorsDto | null
  rebalancings: number
  /** Σ |target weight − drifted weight| of a rebalancing, on average. */
  averageTurnoverPct: number
  costsPerYearPct: number
  /** The last month of OTA CEMAC's rebuilt history the run read; null when it read none. */
  rebuiltIndexUntil: BacktestMonth | null
}

/** GET /backtests/{id}. */
export interface BacktestDto {
  id: string
  name: string
  strategy: BacktestStrategy
  holdings: BacktestHoldingDto[]
  from: BacktestMonth
  to: BacktestMonth
  rebalancing: BacktestRebalancing
  currency: BacktestCurrency
  costPct: number
  dividendsReinvested: boolean
  benchmark: BacktestHoldingDto
  riskFreePct: number
  /** The test period's first month. */
  testFrom: BacktestMonth | null
  status: BacktestStatus
  createdAt: string
  finishedAt: string | null
  /** Why a run failed, in the reader's language. */
  error: string | null
  results: BacktestResultsDto | null
}

export interface BacktestSummaryDto {
  id: string
  name: string
  strategy: BacktestStrategy
  from: BacktestMonth
  to: BacktestMonth
  status: BacktestStatus
  createdAt: string
  annualReturnPct: number | null
  benchmarkReturnPct: number | null
}

/** GET /backtests: the latest first; limit, the account type's (null: no limit). */
export interface BacktestListDto {
  items: BacktestSummaryDto[]
  limit: number | null
}

/** A month's end: the strategy and the benchmark base 100, their falls from their peaks (≤ 0). */
export interface BacktestPointDto {
  month: string
  value: number
  benchmark: number
  drawdownPct: number
  benchmarkDrawdownPct: number
}

/** GET /backtests/{id}/series: from the base month, the month before the period. */
export interface BacktestSeriesDto {
  id: string
  currency: BacktestCurrency
  points: BacktestPointDto[]
  drawdownPeak: string | null
  drawdownTrough: string | null
  recoveredOn: string | null
  testFrom: BacktestMonth | null
}

export interface BacktestYearDto {
  year: number
  /** Below 12 for a part year. */
  months: number
  strategyPct: number
  benchmarkPct: number
  differencePts: number
}

/** GET /backtests/{id}/annual. */
export interface BacktestAnnualDto {
  id: string
  years: BacktestYearDto[]
  positiveYears: number
  bestMonthPct: number | null
  bestMonth: string | null
  worstMonthPct: number | null
  worstMonth: string | null
}

export interface BacktestContributionDto {
  kind: BacktestHoldingKind
  id: string
  code: string
  name: string
  currency: string
  weightPct: number
  annualReturnPct: number | null
  volatilityPct: number | null
  /** Its part of the annualised return, in points: the lines add up to it. */
  contributionPct: number | null
}

/** GET /backtests/{id}/contributions. */
export interface BacktestContributionsDto {
  id: string
  currency: BacktestCurrency
  items: BacktestContributionDto[]
  totalPct: number | null
  averageTurnoverPct: number | null
  costsPerYearPct: number | null
}

/** A holding BT offers, with the first month a period may start at. */
export interface BacktestUniverseItemDto {
  kind: Exclude<BacktestHoldingKind, 'cash'>
  id: string
  code: string
  name: string
  currency: string
  detail: string | null
  firstFrom: BacktestMonth
}

/** GET /backtests/universe: lastTo, the last month complete. */
export interface BacktestUniverseDto {
  items: BacktestUniverseItemDto[]
  lastTo: BacktestMonth
}

export interface BacktestHoldingInputDto {
  kind: Exclude<BacktestHoldingKind, 'cash'>
  id: string
  weightPct: number
}

/** POST /backtests: 202 with the backtest queued. */
export interface BacktestRunDto {
  name: string | null
  strategy: BacktestStrategy
  holdings: BacktestHoldingInputDto[]
  from: BacktestMonth
  to: BacktestMonth
  rebalancing: BacktestRebalancing
  currency: BacktestCurrency
  costPct: number
  dividendsReinvested: boolean
  benchmark: { kind: Exclude<BacktestHoldingKind, 'cash'>; id: string }
  riskFreePct: number
  testFrom: BacktestMonth | null
}
