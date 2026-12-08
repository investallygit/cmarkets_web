import { useTranslation } from 'react-i18next'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'
import { useBacktestSeries } from '@/entities/backtest'
import type { BacktestDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { useChartTheme } from '@/shared/ui/charts/chartTheme'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelEmpty } from '@/shared/ui/StatusViews'
import { testStart, valueDomain, valueRows, yearTicks } from '../lib/valueChart'

/**
 * BT's portfolio value (screen 39): the strategy and the benchmark a month, base 100, the largest
 * loss shaded red from its peak to its recovery, the test period shaded grey; below, the fall from
 * the peak. API GET /backtests/{id}/series.
 */
export function PortfolioValuePanel({ backtest }: { backtest: BacktestDto | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const theme = useChartTheme()
  const done = backtest?.status === 'done'
  const series = useBacktestSeries(backtest?.id ?? null, done)
  const benchmark = backtest
    ? t('bt.value.benchmark', { name: `100% ${backtest.benchmark.code}` })
    : ''
  const month = (value: string) => format.isoDate(value).slice(3)

  return (
    <Panel
      title={t('bt.value.title')}
      code="BT"
      options={backtest ? t('bt.value.options', { currency: backtest.currency }) : null}
      bodyClassName="flex min-h-0 flex-col"
    >
      {!done ? (
        <PanelEmpty message={t(backtest ? 'bt.value.waiting' : 'bt.value.none')} />
      ) : (
        <QueryView query={series}>
          {(data) => {
            const rows = valueRows(data.points)
            const ticks = yearTicks(data.points)
            const test = testStart(data)
            const last = data.points[data.points.length - 1]
            const peak = data.drawdownPeak
            const end = data.recoveredOn ?? data.drawdownTrough
            const strategy = backtest?.results?.strategy
            const year = (value: string) => value.slice(0, 4)
            return (
              <>
                <div
                  role="img"
                  aria-label={t('bt.value.label', {
                    from: month(data.points[0]?.month ?? ''),
                    to: month(last?.month ?? ''),
                    value: format.number(last?.value ?? 100, 0),
                    benchmark: format.number(last?.benchmark ?? 100, 0),
                  })}
                  className="flex min-h-48 flex-[3] flex-col px-1 pt-1"
                >
                  <p aria-hidden className="flex shrink-0 gap-4 pl-10 font-mono text-title">
                    <span className="text-accent-amber">— {t('bt.value.strategy')}</span>
                    <span className="text-secondary">— {benchmark}</span>
                  </p>
                  <div className="min-h-0 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                        <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="2 4" />
                        <XAxis
                          dataKey="month"
                          ticks={ticks}
                          tickFormatter={year}
                          tick={theme.tick}
                          stroke={theme.grid}
                        />
                        <YAxis
                          domain={valueDomain(data.points)}
                          tick={theme.tick}
                          stroke={theme.grid}
                          width={36}
                        />
                        {peak && end && (
                          <ReferenceArea
                            x1={peak}
                            x2={end}
                            fill={theme.down}
                            fillOpacity={0.15}
                            ifOverflow="hidden"
                          />
                        )}
                        {test && last && (
                          <ReferenceArea
                            x1={test}
                            x2={last.month}
                            fill={theme.secondary}
                            fillOpacity={0.1}
                            ifOverflow="hidden"
                          />
                        )}
                        <Line
                          dataKey="benchmark"
                          stroke={theme.secondary}
                          dot={false}
                          strokeWidth={1.5}
                          isAnimationActive={false}
                        />
                        <Line
                          dataKey="value"
                          stroke={theme.amber}
                          dot={false}
                          strokeWidth={2}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div
                  role="img"
                  aria-label={t('bt.value.drawdownLabel', {
                    depth: strategy ? format.percent(strategy.maxDrawdownPct, 1, false) : '—',
                  })}
                  className="flex min-h-24 flex-[1] flex-col px-1"
                >
                  <p className="shrink-0 pl-10 font-sans text-title text-secondary">
                    {t('bt.value.drawdown')}
                  </p>
                  <div className="min-h-0 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={rows} margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
                        <XAxis dataKey="month" hide />
                        <YAxis
                          tick={theme.tick}
                          stroke={theme.grid}
                          width={36}
                          tickFormatter={(value: number) => `${value}%`}
                        />
                        <Area
                          dataKey="drawdown"
                          stroke={theme.down}
                          fill={theme.down}
                          fillOpacity={0.5}
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <p className="shrink-0 border-t px-3 py-1 font-sans text-title text-secondary">
                  {strategy && peak && strategy.drawdownTrough
                    ? t(data.recoveredOn ? 'bt.value.note' : 'bt.value.noteOpen', {
                        from: month(peak),
                        trough: month(strategy.drawdownTrough),
                        to: data.recoveredOn ? month(data.recoveredOn) : '',
                        depth: format.percent(strategy.maxDrawdownPct, 1, false),
                      })
                    : t('bt.value.noLoss')}
                  {test && ` ${t('bt.value.testNote', { from: month(test) })}`}
                </p>
              </>
            )
          }}
        </QueryView>
      )}
    </Panel>
  )
}
