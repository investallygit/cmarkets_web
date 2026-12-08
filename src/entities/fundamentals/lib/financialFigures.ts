import type { CompanyRatiosDto, FinancialLineUnit, RatioRowCode } from '@/shared/api/contracts'

export const MISSING = '—'

interface NumberFormat {
  number: (value: number, decimals?: number) => string
  percent: (value: number, decimals?: number, signed?: boolean) => string
}

/**
 * A figure of the FA statements as its unit writes it: millions and per-share amounts to the
 * unit ("24,000", "-12,140"), percentages "70.7%", multiples "0.4 x", days "36 d".
 */
export function formatFigure(
  value: number | null | undefined,
  unit: FinancialLineUnit,
  format: NumberFormat,
  days = 'd',
): string {
  if (value === null || value === undefined) return MISSING
  switch (unit) {
    case 'percent':
      return format.percent(value, 1, false)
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
