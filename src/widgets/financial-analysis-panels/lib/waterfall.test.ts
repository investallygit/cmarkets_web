import { describe, expect, it } from 'vitest'
import type { FinancialsDto } from '@/shared/api/contracts'
import { waterfallOf } from './waterfall'

const row = (code: string, last: number) => ({
  code,
  unit: 'amount',
  emphasis: false,
  values: [0, last],
  change: null,
  adjusted: [],
})

const bange = {
  periods: [{ fiscalYear: 2024 }, { fiscalYear: 2025 }],
  rows: [
    row('nbi', 52_400),
    row('operatingExpenses', -29_300),
    row('grossOperatingIncome', 23_100),
    row('costOfRisk', -7_100),
    row('incomeTax', -5_000),
    row('netIncome', 11_000),
  ],
} as unknown as FinancialsDto

describe('the earnings build-up (screen 37)', () => {
  it('stands the totals on the axis and hangs each charge from the total before it', () => {
    // The mockup's BANGE 2025, in billions: 52.4, -29.3, 23.1, -7.1, -5.0, 11.0.
    expect(waterfallOf(bange).map((step) => [step.key, step.value, step.range])).toEqual([
      ['nbi', 52.4, [0, 52.4]],
      ['opex', -29.3, [23.1, 52.4]],
      ['goi', 23.1, [0, 23.1]],
      ['costOfRisk', -7.1, [16, 23.1]],
      ['tax', -5, [11, 16]],
      ['netIncome', 11, [0, 11]],
    ])
  })

  it('draws nothing when a step is missing', () => {
    expect(waterfallOf({ ...bange, rows: bange.rows.slice(1) })).toEqual([])
  })
})
