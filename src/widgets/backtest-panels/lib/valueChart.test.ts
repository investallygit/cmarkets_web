import { describe, expect, it } from 'vitest'
import type { BacktestPointDto, BacktestSeriesDto } from '@/shared/api/contracts'
import { testStart, valueDomain, yearTicks } from './valueChart'

const point = (month: string, value: number): BacktestPointDto => ({
  month,
  value,
  benchmark: 100,
  drawdownPct: 0,
  benchmarkDrawdownPct: 0,
})

describe("BT's value chart", () => {
  const points = Array.from({ length: 156 }, (_, index) => {
    const month = new Date(Date.UTC(2014, index, 0))
    return point(month.toISOString().slice(0, 10), 100 + index)
  })

  it('marks every other January past eight years, from the first', () => {
    const ticks = yearTicks(points)
    expect(ticks[0]).toBe('2014-01-31')
    expect(ticks[1]).toBe('2016-01-31')
    expect(yearTicks(points.slice(0, 40))).toEqual([
      '2014-01-31',
      '2015-01-31',
      '2016-01-31',
      '2017-01-31',
    ])
  })

  it('finds the test period month end and rounds the axis out to 50', () => {
    const series = { points, testFrom: '2022-01' } as BacktestSeriesDto
    expect(testStart(series)).toBe('2022-01-31')
    expect(testStart({ ...series, testFrom: null })).toBeNull()
    expect(valueDomain(points)).toEqual([100, 300])
  })
})
