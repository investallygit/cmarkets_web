import {
  addMonths,
  DEFAULT_BACKTEST_HOLDINGS,
  DEFAULT_BACKTEST_RULES,
  defaultTestFrom,
  earliestFrom,
  OTA_CEMAC,
} from '@/entities/backtest'
import type {
  BacktestCurrency,
  BacktestDto,
  BacktestHoldingInputDto,
  BacktestRebalancing,
  BacktestRunDto,
  BacktestStrategy,
  BacktestUniverseDto,
} from '@/shared/api/contracts'

/** The settings as the panel edits them: a number field may be empty while typed. */
export interface BacktestFormState {
  strategy: BacktestStrategy
  holdings: BacktestHoldingInputDto[]
  from: string
  to: string
  rebalancing: BacktestRebalancing
  currency: BacktestCurrency
  costPct: number | null
  dividendsReinvested: boolean
  benchmark: { kind: BacktestHoldingInputDto['kind']; id: string }
  riskFreePct: number | null
  split: boolean
  testFrom: string | null
}

/** A backtest's settings, to run again or change. */
export function formOf(backtest: BacktestDto): BacktestFormState {
  return {
    strategy: backtest.strategy,
    holdings: backtest.holdings.map(({ kind, id, weightPct }) => ({
      kind: kind as BacktestHoldingInputDto['kind'],
      id,
      weightPct,
    })),
    from: backtest.from,
    to: backtest.to,
    rebalancing: backtest.rebalancing,
    currency: backtest.currency,
    costPct: backtest.costPct,
    dividendsReinvested: backtest.dividendsReinvested,
    benchmark: {
      kind: backtest.benchmark.kind as BacktestHoldingInputDto['kind'],
      id: backtest.benchmark.id,
    },
    riskFreePct: backtest.riskFreePct,
    split: backtest.testFrom !== null,
    testFrom: backtest.testFrom,
  }
}

/**
 * The mockup's settings, or an allocation brought from OPT RES or PORT, over the longest period
 * the holdings allow up to the last month complete; the test from the January nearest 60% of it.
 */
export function newForm(
  universe: BacktestUniverseDto,
  holdings: readonly BacktestHoldingInputDto[] = DEFAULT_BACKTEST_HOLDINGS,
): BacktestFormState {
  const offered = new Set(universe.items.map((item) => `${item.kind}:${item.id}`))
  const kept = holdings.filter((holding) => offered.has(`${holding.kind}:${holding.id}`))
  const benchmark = { kind: 'index' as const, id: OTA_CEMAC }
  const to = universe.lastTo
  const earliest = earliestFrom(universe.items, [...kept, benchmark])
  let from =
    earliest && earliest > DEFAULT_BACKTEST_RULES.from ? earliest : DEFAULT_BACKTEST_RULES.from
  if (from > addMonths(to, -11)) from = addMonths(to, -11)
  return {
    strategy: 'fixed',
    holdings: kept.map((holding) => ({ ...holding })),
    from,
    to,
    rebalancing: DEFAULT_BACKTEST_RULES.rebalancing,
    currency: DEFAULT_BACKTEST_RULES.currency,
    costPct: DEFAULT_BACKTEST_RULES.costPct,
    dividendsReinvested: DEFAULT_BACKTEST_RULES.dividendsReinvested,
    benchmark,
    riskFreePct: DEFAULT_BACKTEST_RULES.riskFreePct,
    split: DEFAULT_BACKTEST_RULES.split,
    testFrom: defaultTestFrom(from, to),
  }
}

/** What POST /backtests is sent. */
export function runOf(form: BacktestFormState): BacktestRunDto {
  return {
    name: null,
    strategy: form.strategy,
    holdings: form.holdings,
    from: form.from,
    to: form.to,
    rebalancing: form.rebalancing,
    currency: form.currency,
    costPct: form.costPct ?? 0,
    dividendsReinvested: form.dividendsReinvested,
    benchmark: form.benchmark,
    riskFreePct: form.riskFreePct ?? 0,
    testFrom: form.split ? form.testFrom : null,
  }
}
