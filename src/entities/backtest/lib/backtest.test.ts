import { describe, expect, it } from 'vitest'
import type { BacktestDto, BacktestUniverseItemDto } from '@/shared/api/contracts'
import {
  addMonths,
  backtestIssues,
  DEFAULT_BACKTEST_HOLDINGS,
  defaultTestFrom,
  earliestFrom,
  importAllocation,
  monthsBetween,
  OTA_CEMAC,
  realismChecks,
  totalWeight,
} from './backtest'

const item = (kind: BacktestUniverseItemDto['kind'], id: string, firstFrom: string) =>
  ({
    kind,
    id,
    code: id,
    name: id,
    currency: 'XAF',
    detail: null,
    firstFrom,
  }) as BacktestUniverseItemDto

describe('the months of a backtest', () => {
  it('moves and counts months across years', () => {
    expect(addMonths('2014-01', -1)).toBe('2013-12')
    expect(addMonths('2021-10', 3)).toBe('2022-01')
    expect(monthsBetween('2014-01', '2026-11')).toBe(155)
    expect(monthsBetween('2026-01', '2026-01')).toBe(1)
  })

  it('starts the test in the January nearest 60% of the period, as the mockup splits it', () => {
    expect(defaultTestFrom('2014-01', '2026-11')).toBe('2022-01')
    expect(defaultTestFrom('2017-12', '2026-11')).toBe('2023-01')
    expect(defaultTestFrom('2025-01', '2025-12')).toBeNull()
  })

  it('starts no earlier than the latest first month of the holdings and benchmark', () => {
    const universe = [item('index', OTA_CEMAC, '2014-01'), item('etf', 'AGGG.LSE', '2017-12')]
    expect(earliestFrom(universe, [{ kind: 'index', id: OTA_CEMAC }])).toBe('2014-01')
    expect(
      earliestFrom(universe, [
        { kind: 'index', id: OTA_CEMAC },
        { kind: 'etf', id: 'AGGG.LSE' },
      ]),
    ).toBe('2017-12')
    expect(earliestFrom(universe, [{ kind: 'etf', id: 'NOPE' }])).toBeNull()
  })
})

describe('the settings of a backtest', () => {
  const form = {
    holdings: DEFAULT_BACKTEST_HOLDINGS,
    from: '2018-01',
    to: '2026-11',
    costPct: 0.4,
    riskFreePct: 4.5,
    testFrom: '2023-01',
  }

  it('run with the mockup allocation, 100% in all', () => {
    expect(totalWeight(DEFAULT_BACKTEST_HOLDINGS)).toBe(100)
    expect(backtestIssues(form, '2017-12', '2026-11')).toEqual([])
  })

  it('say what stops them', () => {
    expect(
      backtestIssues(
        {
          ...form,
          holdings: [{ kind: 'index', id: OTA_CEMAC, weightPct: 90 }],
          from: '2016-01',
          testFrom: '2015-01',
          costPct: 6,
          riskFreePct: -1,
        },
        '2017-12',
        '2026-11',
      ),
    ).toEqual(['weights', 'history', 'test', 'cost', 'riskFree'])
    expect(backtestIssues({ ...form, holdings: [], to: '2026-12' }, '2017-12', '2026-11')).toEqual([
      'holdings',
      'period',
    ])
    // No first month: OTA CEMAC, the benchmark, without its CEMAC_BOND_INDEX file.
    expect(backtestIssues(form, null, '2026-11')).toEqual(['unavailable'])
  })
})

describe('the realism checks', () => {
  const backtest = {
    costPct: 0.4,
    dividendsReinvested: true,
    holdings: [{ kind: 'etf' }],
    results: { rebuiltIndexUntil: '2018-12' },
  } as unknown as BacktestDto

  it('meet the rules of the run and always warn of past results', () => {
    expect(realismChecks(backtest)).toEqual([
      { check: 'lookAhead', met: true },
      { check: 'costs', met: true },
      { check: 'etfFees', met: true },
      { check: 'survivorship', met: true },
      { check: 'dates', met: true },
      { check: 'rebuiltIndex', met: false },
      { check: 'pastResults', met: false },
    ])
    const plain = { ...backtest, costPct: 0, holdings: [], results: null } as unknown as BacktestDto
    expect(realismChecks(plain).map(({ check, met }) => `${check}:${met}`)).toEqual([
      'lookAhead:true',
      'costs:false',
      'survivorship:true',
      'dates:true',
      'pastResults:false',
    ])
  })
})

describe('an allocation brought from OPT RES or PORT', () => {
  it('keeps what BT can test, weighs it to 100% and names what it left out', () => {
    const universe = [item('etf', 'IWDA.LSE', '2010-01'), item('security', 'SEMC', '2016-12')]
    const { holdings, skipped } = importAllocation(
      [
        { securityId: 'IWDA.LSE', code: 'IWDA', weightPct: 40 },
        { securityId: 'SEMC', code: 'SEMC', weightPct: 20 },
        { securityId: 'ECMR', code: 'ECMR 6.25 2029', weightPct: 30 },
        { securityId: 'X', code: 'X', weightPct: 0 },
      ],
      universe,
    )
    expect(holdings).toEqual([
      { kind: 'etf', id: 'IWDA.LSE', weightPct: 66.67 },
      { kind: 'security', id: 'SEMC', weightPct: 33.33 },
    ])
    expect(skipped).toEqual(['ECMR 6.25 2029'])
    expect(
      totalWeight(
        importAllocation(
          [1, 2, 3].map((n) => ({ securityId: 'IWDA.LSE', code: 'IWDA', weightPct: n })),
          universe,
        ).holdings,
      ),
    ).toBe(100)
  })
})
