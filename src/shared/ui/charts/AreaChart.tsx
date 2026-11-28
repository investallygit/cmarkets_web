import {
  AreaSeries,
  createChart,
  CrosshairMode,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
  type Time,
} from 'lightweight-charts'
import { useEffect, useRef, useState } from 'react'
import type { HistoryPointDto } from '@/shared/api/contracts'
import { useLocale } from '@/shared/i18n'
import { formatNumber } from '@/shared/lib/format'
import { cssVar, withAlpha } from '@/shared/lib/theme'
import { baseChartOptions, chartLocalization, formatChartTime, toChartTime } from './chartOptions'

/** The point under the crosshair. */
interface HoveredPoint {
  time: Time
  value: number
}

interface AreaChartProps {
  points: readonly HistoryPointDto[]
  /** What the chart shows, for screen readers (useChartLabel): the name of the figure. */
  label: string
  intraday: boolean
  decimals: number
  /** Latest real-time value, applied to the last point. */
  liveValue?: number
  /** Design token of the line and its fill. */
  color?: `--${string}`
  /** In a document: no wheel zoom or drag, so the page scrolls over the chart. */
  fixed?: boolean
}

/**
 * Price area chart (TradingView Lightweight Charts, spec section 7). The crosshair snaps to the
 * line, and the date and value of the point under it show at the top left.
 */
export function AreaChart({
  points,
  label,
  intraday,
  decimals,
  liveValue,
  color = '--info',
  fixed = false,
}: AreaChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  // The chart is created with them: they do not change afterwards.
  const [style] = useState({ color, fixed })
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null)
  const locale = useLocale()
  const [hovered, setHovered] = useState<HoveredPoint | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const crosshairLabel = { labelBackgroundColor: cssVar('--bg-selected') }
    const chart = createChart(container, {
      ...baseChartOptions(),
      // Magnet: the horizontal line and its axis label give the value of the point, not the
      // height of the pointer.
      crosshair: { mode: CrosshairMode.Magnet, vertLine: crosshairLabel, horzLine: crosshairLabel },
      ...(style.fixed && { handleScroll: false, handleScale: false }),
    })
    const lineColor = cssVar(style.color)
    const series = chart.addSeries(AreaSeries, {
      lineColor,
      lineWidth: 2,
      topColor: withAlpha(lineColor, 0.3),
      bottomColor: withAlpha(lineColor, 0.02),
      priceLineColor: cssVar('--accent-amber'),
    })
    seriesRef.current = series
    const onCrosshairMove = (param: MouseEventParams) => {
      const point = param.point && param.seriesData.get(series)
      setHovered(
        param.time !== undefined && point && 'value' in point
          ? { time: param.time, value: point.value }
          : null,
      )
    }
    chart.subscribeCrosshairMove(onCrosshairMove)
    chartRef.current = chart
    return () => {
      chart.unsubscribeCrosshairMove(onCrosshairMove)
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
    }
  }, [style])

  useEffect(() => {
    chartRef.current?.applyOptions({ localization: chartLocalization(locale, decimals) })
  }, [locale, decimals])

  useEffect(() => {
    const chart = chartRef.current
    const series = seriesRef.current
    if (!chart || !series) return
    chart.applyOptions({ timeScale: { timeVisible: intraday, secondsVisible: false } })
    series.setData(
      points.map((point) => ({ time: toChartTime(point.time, intraday), value: point.value })),
    )
    chart.timeScale().fitContent()
  }, [points, intraday])

  useEffect(() => {
    const last = points.at(-1)
    if (liveValue === undefined || !last) return
    seriesRef.current?.update({ time: toChartTime(last.time, intraday), value: liveValue })
  }, [liveValue, points, intraday])

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} role="figure" aria-label={label} className="h-full w-full" />
      {hovered && (
        <div className="pointer-events-none absolute top-1 left-2 z-10 flex items-baseline gap-x-3 font-mono text-title">
          <span className="text-secondary">{formatChartTime(hovered.time)}</span>
          <span className="text-primary">{formatNumber(hovered.value, locale, decimals)}</span>
        </div>
      )}
    </div>
  )
}
