import type { LiquidityBand, LiquidityPeriod } from '@/shared/api/contracts'

/** The periods LIQ offers, 3 months by default (screen 38). */
export const LIQUIDITY_PERIODS: readonly LiquidityPeriod[] = [1, 3, 12]

export const DEFAULT_LIQUIDITY_PERIOD: LiquidityPeriod = 3

/** The share of a session's volume the exit calculator takes by default (spec section 14.8). */
export const DEFAULT_PARTICIPATION_PCT = 25

/** The mockup's position: XAF 250 M. */
export const DEFAULT_POSITION = 250_000_000

/** A month of sessions, as section 14.8 counts them (N = 21). */
export const SESSIONS_A_MONTH = 21

/** The period a URL names (?period=12), the default for anything else. */
export function liquidityPeriod(value: string | null): LiquidityPeriod {
  const months = Number(value)
  return LIQUIDITY_PERIODS.find((period) => period === months) ?? DEFAULT_LIQUIDITY_PERIOD
}

/** A score's colour as section 14.8 gives it: green from 75, amber 50 to 75, red below 50. */
export function scoreBand(score: number): LiquidityBand {
  return score >= 75 ? 'green' : score >= 50 ? 'amber' : 'red'
}

/** The token of a band, for its text and its bar. */
export const BAND_TEXT: Record<LiquidityBand, string> = {
  green: 'text-up',
  amber: 'text-warning',
  red: 'text-down',
}

export const BAND_FILL: Record<LiquidityBand, string> = {
  green: 'bg-up',
  amber: 'bg-warning',
  red: 'bg-down',
}

/** "About 9 months of trading": the sessions to exit, in months of 21 sessions, at least one. */
export function exitMonths(sessions: number): number {
  return Math.max(1, Math.round(sessions / SESSIONS_A_MONTH))
}

/** XAF in millions, as LIQ's columns read them. */
export function millions(value: number): number {
  return value / 1_000_000
}

/** XAF in billions, the bonds' nominal traded. */
export function billions(value: number): number {
  return value / 1_000_000_000
}
