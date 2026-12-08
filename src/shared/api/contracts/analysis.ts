import type { CurrencyCode } from './common'
import type {
  BankComparisonDto,
  BankRatiosDto,
  CobacThresholdsDto,
  CompanyRatiosDto,
  StatementModel,
} from './financials'

/** Ratios computed by the server on the last annual accounts and the last price (spec section 3). */
export type RatioKey =
  'pe' | 'dividendYield' | 'priceToBook' | 'roe' | 'netDebtToEquity' | 'ebitdaMargin' | 'netMargin'

/** P/E, price-to-book and net debt / equity are multiples ("11.4x"); the others are percentages. */
export type Ratios = Record<RatioKey, number | null>

/** GET /securities/{id}/ratios: an equity's ratios and the averages of its sector. */
export interface RatiosDto {
  securityId: string
  sector: string
  /** Fiscal year of the accounts used. */
  fiscalYear: number
  ratios: Ratios
  /** Averages over the equities of the same sector that CMarket covers. */
  sectorAverages: Ratios
  /** Section 14.7's ratios of the last five years published, oldest first (screen 36). */
  years: CompanyRatiosDto[]
  /** The template read: the issuer's unless asked. */
  model: StatementModel
  /** A bank's ratios of the last five years (screen 37); empty for a company. */
  bankYears: BankRatiosDto[]
  /** The COBAC thresholds a bank's ratios are read against; null for a company. */
  thresholds: CobacThresholdsDto | null
}

/** GET /analysis/compare?ids=SEMC,BANGE: one item per security, in the order asked. */
export interface ComparisonItemDto {
  securityId: string
  code: string
  name: string
  sector: string
  ratios: Ratios
  /** With model=bank, the bank's latest year (screen 37); null otherwise. */
  bank: BankComparisonDto | null
}

/** Criteria on a list of values: the security's value is one of them. */
export type ScreenerListField = 'market' | 'country' | 'sector'

/**
 * Criteria on a figure. Market cap is in the security's currency, multiples in "x", the other
 * figures in percent; revenue growth is the compound annual growth over the last 5 years.
 */
export type ScreenerRangeField =
  | 'marketCap'
  | 'pe'
  | 'dividendYield'
  | 'roe'
  | 'netDebtToEquity'
  | 'change1y'
  | 'priceToBook'
  | 'netMargin'
  | 'revenueGrowth'
  | 'beta'

export type ScreenerField = ScreenerListField | ScreenerRangeField

/** Bounds are included; null leaves that side open. A security without the figure fails. */
export type ScreenerCriterionDto =
  | { field: ScreenerListField; values: string[] }
  | { field: ScreenerRangeField; min: number | null; max: number | null }

/** POST /analysis/screener: every criterion must hold. */
export interface ScreenerRequestDto {
  criteria: ScreenerCriterionDto[]
}

export interface ScreenerRowDto {
  securityId: string
  code: string
  name: string
  sector: string
  country: string
  currency: CurrencyCode
  last: number
  changePct: number
  isDelayed: boolean
  marketCap: number
  pe: number | null
  dividendYield: number | null
  roe: number | null
  netDebtToEquity: number | null
  change1y: number | null
  priceToBook: number | null
  netMargin: number | null
  revenueGrowth: number | null
  beta: number | null
}

export interface ScreenerResultDto {
  /** Equities of the markets asked, before the other criteria: "5 of 8 securities". */
  universe: number
  /** Largest market cap first. */
  items: ScreenerRowDto[]
}

/** GET /analysis/screens: the user's saved screens. */
export interface SavedScreenDto {
  id: string
  name: string
  criteria: ScreenerCriterionDto[]
}

/** POST /analysis/screens returns the SavedScreenDto created. */
export interface SavedScreenInputDto {
  name: string
  criteria: ScreenerCriterionDto[]
}
