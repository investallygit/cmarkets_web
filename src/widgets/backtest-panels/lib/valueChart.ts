import type { BacktestPointDto, BacktestSeriesDto } from '@/shared/api/contracts'

/** A month of the chart: the values, the falls (negative), its year for the axis. */
export interface ValueRow {
  month: string
  value: number
  benchmark: number
  drawdown: number
}

export const valueRows = (points: readonly BacktestPointDto[]): ValueRow[] =>
  points.map((point) => ({
    month: point.month,
    value: point.value,
    benchmark: point.benchmark,
    drawdown: point.drawdownPct,
  }))

/** The January month ends the axis marks, one every two years past eight years. */
export function yearTicks(points: readonly BacktestPointDto[]): string[] {
  const januaries = points
    .filter((point) => point.month.slice(5, 7) === '01')
    .map((point) => point.month)
  const step = januaries.length > 8 ? 2 : 1
  return januaries.filter((_, index) => index % step === 0)
}

/** The month end a test period's first month falls in: 2022-01 is 2022-01-31. */
export function testStart(series: BacktestSeriesDto): string | null {
  if (!series.testFrom) return null
  return series.points.find((point) => point.month.startsWith(series.testFrom ?? ''))?.month ?? null
}

/** The values' range, rounded out to 50, for the axis. */
export function valueDomain(points: readonly BacktestPointDto[]): [number, number] {
  const values = points.flatMap((point) => [point.value, point.benchmark])
  if (values.length === 0) return [0, 100]
  const low = Math.floor(Math.min(...values) / 50) * 50
  const high = Math.ceil(Math.max(...values) / 50) * 50
  return [low, high === low ? low + 50 : high]
}
