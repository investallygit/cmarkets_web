import { describe, expect, it } from 'vitest'
import { formatNumber, formatPercent } from '@/shared/lib/format'
import { formatFigure, RATIO_DIRECTIONS, trendTone } from './financialFigures'

const en = {
  number: (value: number, decimals = 2) => formatNumber(value, 'en', decimals),
  percent: (value: number, decimals = 2, signed = true) =>
    formatPercent(value, 'en', decimals, signed),
}

describe('the FA figures (screen 36)', () => {
  it('writes each unit as the mockup does', () => {
    expect(formatFigure(24000, 'amount', en)).toBe('24,000')
    expect(formatFigure(-12140, 'amount', en)).toBe('-12,140')
    expect(formatFigure(4610, 'perShare', en)).toBe('4,610')
    expect(formatFigure(70.7, 'percent', en)).toBe('70.7%')
    expect(formatFigure(0.4, 'multiple', en)).toBe('0.4 x')
    expect(formatFigure(36, 'days', en)).toBe('36 d')
    expect(formatFigure(null, 'amount', en)).toBe('—')
  })

  it('greens what improved over a year, reds what worsened, greys what held', () => {
    // Net debt / EBITDA falls: better; ROE rises: better.
    expect(trendTone([0.73, 0.5, 0.39], RATIO_DIRECTIONS.netDebtToEbitda)).toBe('up')
    expect(trendTone([24, 25.9], RATIO_DIRECTIONS.roePct)).toBe('up')
    expect(trendTone([5.2, 5.0], RATIO_DIRECTIONS.capexToRevenuePct)).toBe('up')
    expect(trendTone([1.5, 1.4], RATIO_DIRECTIONS.currentRatio)).toBe('down')
    // Within 1%: stable; a year missing: stable too.
    expect(trendTone([1.6, 1.6], RATIO_DIRECTIONS.currentRatio)).toBe('flat')
    expect(trendTone([null, 36], RATIO_DIRECTIONS.workingCapitalDays)).toBe('flat')
  })
})
