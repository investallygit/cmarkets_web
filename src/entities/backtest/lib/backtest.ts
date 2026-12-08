import type {
  BacktestCurrency,
  BacktestDto,
  BacktestHoldingInputDto,
  BacktestMonth,
  BacktestRebalancing,
  BacktestStrategy,
  BacktestUniverseItemDto,
} from '@/shared/api/contracts'

/** The strategies in the settings' order (screen 39). */
export const BACKTEST_STRATEGIES: readonly BacktestStrategy[] = [
  'fixed',
  'riskParity',
  'momentum',
  'trend',
  'coreSatellite',
]

export const BACKTEST_REBALANCINGS: readonly BacktestRebalancing[] = [
  'monthly',
  'quarterly',
  'annual',
]

export const BACKTEST_CURRENCIES: readonly BacktestCurrency[] = ['XAF', 'EUR', 'USD']

/** CMarket's OTA bond index, as BT's holdings and benchmark name it. */
export const OTA_CEMAC = 'OTA-CEMAC'

/** The shortest period the API takes: a year of months. */
export const MIN_BACKTEST_MONTHS = 12

/** The largest number of holdings. */
export const MAX_BACKTEST_HOLDINGS = 20

export const MAX_COST_PCT = 5

export const MAX_RISK_FREE_PCT = 20

/** The mockup's case: 45% OTA CEMAC, 25% MSCI World, 10% emerging markets, bonds and gold. */
export const DEFAULT_BACKTEST_HOLDINGS: readonly BacktestHoldingInputDto[] = [
  { kind: 'index', id: OTA_CEMAC, weightPct: 45 },
  { kind: 'etf', id: 'IWDA.LSE', weightPct: 25 },
  { kind: 'etf', id: 'EIMI.LSE', weightPct: 10 },
  { kind: 'etf', id: 'AGGG.LSE', weightPct: 10 },
  { kind: 'etf', id: 'IGLN.LSE', weightPct: 10 },
]

/** The mockup's rules: from January 2014, quarterly, 0.40% of costs, a risk-free rate of 4.50%. */
export const DEFAULT_BACKTEST_RULES = {
  from: '2014-01',
  rebalancing: 'quarterly' as BacktestRebalancing,
  currency: 'XAF' as BacktestCurrency,
  costPct: 0.4,
  dividendsReinvested: true,
  riskFreePct: 4.5,
  split: true,
}

/** The share of the period kept for tuning before the test: 2014–2021 then 2022–2026 on the mockup. */
const TRAINING_SHARE = 0.6

export const holdingKey = (holding: { kind: string; id: string }) => `${holding.kind}:${holding.id}`

/** A month moved by n months: addMonths('2014-01', -1) is '2013-12'. */
export function addMonths(month: BacktestMonth, count: number): BacktestMonth {
  const [year, number] = month.split('-').map(Number)
  const index = year * 12 + (number - 1) + count
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
}

/** The months from the first to the last, both counted. */
export function monthsBetween(from: BacktestMonth, to: BacktestMonth): number {
  const [fromYear, fromMonth] = from.split('-').map(Number)
  const [toYear, toMonth] = to.split('-').map(Number)
  return (toYear - fromYear) * 12 + (toMonth - fromMonth) + 1
}

export const totalWeight = (holdings: readonly { weightPct: number }[]) =>
  Math.round(holdings.reduce((sum, holding) => sum + holding.weightPct, 0) * 100) / 100

/**
 * The first month a period may start at: the latest of the holdings' and the benchmark's first
 * months (each holding needs a price at the end of the month before). Null for one BT does not offer.
 */
export function earliestFrom(
  universe: readonly BacktestUniverseItemDto[],
  holdings: readonly { kind: string; id: string }[],
): BacktestMonth | null {
  const firsts = new Map(universe.map((item) => [holdingKey(item), item.firstFrom]))
  let earliest: BacktestMonth | null = null
  for (const holding of holdings) {
    const first = firsts.get(holdingKey(holding))
    if (!first) return null
    if (!earliest || first > earliest) earliest = first
  }
  return earliest
}

/** The January nearest 60% of the period: where the test starts by default. */
export function defaultTestFrom(from: BacktestMonth, to: BacktestMonth): BacktestMonth | null {
  const months = monthsBetween(from, to)
  if (months < 2 * MIN_BACKTEST_MONTHS) return null
  const cut = addMonths(from, Math.round(months * TRAINING_SHARE))
  const [year, month] = cut.split('-').map(Number)
  const january = `${month > 6 ? year + 1 : year}-01`
  return january > from && january <= to ? january : null
}

export type BacktestFormIssue =
  'holdings' | 'weights' | 'period' | 'unavailable' | 'history' | 'test' | 'cost' | 'riskFree'

export interface BacktestForm {
  holdings: readonly BacktestHoldingInputDto[]
  from: BacktestMonth
  to: BacktestMonth
  costPct: number
  riskFreePct: number
  testFrom: BacktestMonth | null
}

/** What stops the settings from running, in the order the panel lists them. */
export function backtestIssues(
  form: BacktestForm,
  earliest: BacktestMonth | null,
  lastTo: BacktestMonth,
): BacktestFormIssue[] {
  const issues: BacktestFormIssue[] = []
  const { holdings } = form
  if (holdings.length === 0 || holdings.length > MAX_BACKTEST_HOLDINGS) issues.push('holdings')
  else if (holdings.some((holding) => !(holding.weightPct > 0)) || totalWeight(holdings) !== 100)
    issues.push('weights')
  if (form.to > lastTo || monthsBetween(form.from, form.to) < MIN_BACKTEST_MONTHS)
    issues.push('period')
  // Without a first month, a holding or the benchmark has no history at all: OTA CEMAC before
  // its CEMAC_BOND_INDEX file is uploaded (the live site of 8 December), not a date to wait for.
  else if (!earliest) issues.push('unavailable')
  else if (form.from < earliest) issues.push('history')
  if (form.testFrom && (form.testFrom <= form.from || form.testFrom > form.to)) issues.push('test')
  if (!(form.costPct >= 0 && form.costPct <= MAX_COST_PCT)) issues.push('cost')
  if (!(form.riskFreePct >= 0 && form.riskFreePct <= MAX_RISK_FREE_PCT)) issues.push('riskFree')
  return issues
}

export type RealismCheck =
  'lookAhead' | 'costs' | 'etfFees' | 'survivorship' | 'dates' | 'rebuiltIndex' | 'pastResults'

/** The realism checks of the mockup, each met (✓) or to bear in mind (!). */
export function realismChecks(backtest: BacktestDto): { check: RealismCheck; met: boolean }[] {
  const checks: { check: RealismCheck; met: boolean }[] = [
    { check: 'lookAhead', met: true },
    { check: 'costs', met: backtest.costPct > 0 },
  ]
  if (backtest.holdings.some((holding) => holding.kind === 'etf'))
    checks.push({ check: 'etfFees', met: true })
  checks.push({ check: 'survivorship', met: true })
  checks.push({ check: 'dates', met: backtest.dividendsReinvested })
  if (backtest.results?.rebuiltIndexUntil) checks.push({ check: 'rebuiltIndex', met: false })
  checks.push({ check: 'pastResults', met: false })
  return checks
}

/**
 * An allocation brought from OPT RES or PORT: the lines BT can test (ETFs, BVMAC shares, by their
 * id in the universe) with their weights brought back to 100%, two decimals, the rounding on the
 * largest; the codes of the lines left out (bonds, foreign shares).
 */
export function importAllocation(
  lines: readonly { securityId: string; code: string; weightPct: number }[],
  universe: readonly BacktestUniverseItemDto[],
): { holdings: BacktestHoldingInputDto[]; skipped: string[] } {
  const kinds = new Map(
    universe.filter((item) => item.kind !== 'index').map((item) => [item.id, item.kind]),
  )
  const kept = lines.filter((line) => line.weightPct > 0 && kinds.has(line.securityId))
  const skipped = lines
    .filter((line) => line.weightPct > 0 && !kinds.has(line.securityId))
    .map((line) => line.code)
  const total = kept.reduce((sum, line) => sum + line.weightPct, 0)
  if (total <= 0) return { holdings: [], skipped }
  const holdings = kept.slice(0, MAX_BACKTEST_HOLDINGS).map((line): BacktestHoldingInputDto => ({
    kind: kinds.get(line.securityId) as BacktestHoldingInputDto['kind'],
    id: line.securityId,
    weightPct: Math.round((line.weightPct / total) * 10_000) / 100,
  }))
  const rest = Math.round((100 - totalWeight(holdings)) * 100) / 100
  if (rest !== 0 && holdings.length > 0) {
    const largest = holdings.reduce((best, holding) =>
      holding.weightPct > best.weightPct ? holding : best,
    )
    largest.weightPct = Math.round((largest.weightPct + rest) * 100) / 100
  }
  return { holdings, skipped }
}
