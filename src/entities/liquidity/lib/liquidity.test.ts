import { describe, expect, it } from 'vitest'
import { billions, exitMonths, liquidityPeriod, millions, scoreBand } from './liquidity'

describe('LIQ (screen 38)', () => {
  it('reads the period of the URL, 3 months otherwise', () => {
    expect(liquidityPeriod('1')).toBe(1)
    expect(liquidityPeriod('12')).toBe(12)
    expect(liquidityPeriod('6')).toBe(3)
    expect(liquidityPeriod(null)).toBe(3)
  })

  it('colours a score green from 75, amber from 50, red below', () => {
    expect([93, 75, 74, 50, 49, 0].map(scoreBand)).toEqual([
      'green',
      'green',
      'amber',
      'amber',
      'red',
      'red',
    ])
  })

  it('says the sessions to exit in months of 21 sessions', () => {
    // The mockup's SEMC: 185 sessions, about 9 months.
    expect(exitMonths(185)).toBe(9)
    expect(exitMonths(3)).toBe(1)
  })

  it('reads XAF in millions and billions', () => {
    expect(millions(5_400_000)).toBe(5.4)
    expect(billions(12_400_000_000)).toBe(12.4)
  })
})
