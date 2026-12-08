import type {
  BankRatioRowCode,
  BankRatiosDto,
  CompanyRatiosDto,
  FinancialLineUnit,
  RatioRowCode,
} from '@/shared/api/contracts'

export const MISSING = '—'

interface NumberFormat {
  number: (value: number, decimals?: number) => string
  percent: (value: number, decimals?: number, signed?: boolean) => string
}

/**
 * A figure of the FA statements as its unit writes it: millions and per-share amounts to the
 * unit ("24,000", "-12,140"), percentages "70.7%" (or to `decimals`, a bank's ROA "1.09%"),
 * multiples "0.4 x", days "36 d".
 */
export function formatFigure(
  value: number | null | undefined,
  unit: FinancialLineUnit,
  format: NumberFormat,
  days = 'd',
  decimals = 1,
): string {
  if (value === null || value === undefined) return MISSING
  switch (unit) {
    case 'percent':
      return format.percent(value, decimals, false)
    case 'multiple':
      return `${format.number(value, 1)} x`
    case 'days':
      return `${format.number(value, 0)} ${days}`
    default:
      return format.number(value, 0)
  }
}

/** Whether a ratio is better higher or lower (screen 36: green improved, red worse). */
export const RATIO_DIRECTIONS: Readonly<Record<RatioRowCode, 'higher' | 'lower'>> = {
  ebitdaMarginPct: 'higher',
  netMarginPct: 'higher',
  roePct: 'higher',
  roaPct: 'higher',
  netDebtToEbitda: 'lower',
  netDebtToEquityPct: 'lower',
  interestCover: 'higher',
  workingCapitalDays: 'lower',
  currentRatio: 'higher',
  capexToRevenuePct: 'lower',
  freeCashFlow: 'higher',
  dividendCover: 'higher',
}

export const RATIO_UNITS: Readonly<Record<RatioRowCode, FinancialLineUnit>> = {
  ebitdaMarginPct: 'percent',
  netMarginPct: 'percent',
  roePct: 'percent',
  roaPct: 'percent',
  netDebtToEbitda: 'multiple',
  netDebtToEquityPct: 'percent',
  interestCover: 'multiple',
  workingCapitalDays: 'days',
  currentRatio: 'multiple',
  capexToRevenuePct: 'percent',
  freeCashFlow: 'amount',
  dividendCover: 'multiple',
}

/** Within this share of the year before, a ratio is "stable" (grey). */
const STABLE_SHARE = 0.01

export type TrendTone = 'up' | 'down' | 'flat'

/**
 * The tone of a ratio's last year against the one before: "up" when it improved (higher, or lower
 * for a ratio better lower), "down" when it worsened, "flat" within 1% or without both years.
 */
export function trendTone(
  values: readonly (number | null)[],
  direction: 'higher' | 'lower',
): TrendTone {
  const known = values.filter((value): value is number => value !== null)
  if (known.length < 2) return 'flat'
  const last = known[known.length - 1]
  const before = known[known.length - 2]
  if (Math.abs(last - before) <= Math.abs(before) * STABLE_SHARE) return 'flat'
  const rose = last > before
  return rose === (direction === 'higher') ? 'up' : 'down'
}

/** A ratio over the years of GET /ratios, oldest first. */
export const ratioSeries = (years: readonly CompanyRatiosDto[], code: RatioRowCode) =>
  years.map((year) => year[code])

/** Whether a bank ratio is better higher or lower (screen 37's trends). */
export const BANK_RATIO_DIRECTIONS: Readonly<Record<BankRatioRowCode, 'higher' | 'lower'>> = {
  costToIncomePct: 'lower',
  roePct: 'higher',
  roaPct: 'higher',
  netInterestIncomeToNbiPct: 'higher',
  nplRatioPct: 'lower',
  coveragePct: 'higher',
  costOfRiskPct: 'lower',
  capitalAdequacyPct: 'higher',
  liquidityPct: 'higher',
  loansToDepositsPct: 'lower',
}

/**
 * The decimals of a percentage the mockups print otherwise than to one: a bank's ROA and cost of
 * risk to two ("1.09%", "1.33%"), its one-month liquidity and coverage to the unit ("148%", "72%").
 */
export const FIGURE_DECIMALS: Readonly<Partial<Record<string, number>>> = {
  roaPct: 2,
  costOfRiskPct: 2,
  liquidityPct: 0,
  coveragePct: 0,
}

/** A bank ratio over the years of GET /ratios?model=bank, oldest first. */
export const bankRatioSeries = (years: readonly BankRatiosDto[], code: BankRatioRowCode) =>
  years.map((year) => year[code])

/** The median of the values known (screen 37's CEMAC median); null without any. */
export function median(values: readonly (number | null)[]): number | null {
  const known = values.filter((value): value is number => value !== null).sort((a, b) => a - b)
  if (known.length === 0) return null
  const middle = Math.floor(known.length / 2)
  return known.length % 2 === 1 ? known[middle] : (known[middle - 1] + known[middle]) / 2
}
