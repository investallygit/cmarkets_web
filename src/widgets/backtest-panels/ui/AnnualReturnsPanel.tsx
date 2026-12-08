import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { useBacktestAnnual } from '@/entities/backtest'
import type { BacktestDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelEmpty } from '@/shared/ui/StatusViews'

const tone = (value: number) => (value > 0 ? 'text-up' : value < 0 ? 'text-down' : 'text-primary')

/**
 * BT's annual returns (screen 39): the strategy, the benchmark and the difference in points each
 * year, a part year with its months; the years the strategy gained, its best and worst months.
 * API GET /backtests/{id}/annual.
 */
export function AnnualReturnsPanel({ backtest }: { backtest: BacktestDto | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const done = backtest?.status === 'done'
  const annual = useBacktestAnnual(backtest?.id ?? null, done)
  const pct = (value: number) => format.percent(value, 1)

  return (
    <Panel
      title={t('bt.annual.title')}
      code="BT"
      options={t('bt.annual.options')}
      bodyClassName="flex flex-col"
    >
      {!done ? (
        <PanelEmpty message={t(backtest ? 'bt.value.waiting' : 'bt.value.none')} />
      ) : (
        <QueryView query={annual}>
          {(data) => (
            <>
              <table className="w-full font-mono text-data">
                <thead>
                  <tr className="text-title text-secondary">
                    <th scope="col" className="px-2 py-1 text-left font-sans font-normal">
                      {t('bt.annual.year')}
                    </th>
                    {(['strategy', 'benchmark', 'difference'] as const).map((column) => (
                      <th
                        key={column}
                        scope="col"
                        className="px-2 py-1 text-right font-sans font-normal"
                      >
                        {t(`bt.annual.${column}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.years.map((year) => (
                    <tr key={year.year} className="border-t">
                      <th scope="row" className="px-2 py-1 text-left font-normal text-primary">
                        {year.months < 12
                          ? t('bt.annual.part', { year: year.year, count: year.months })
                          : year.year}
                      </th>
                      <td className={clsx('px-2 py-1 text-right', tone(year.strategyPct))}>
                        {pct(year.strategyPct)}
                      </td>
                      <td className={clsx('px-2 py-1 text-right', tone(year.benchmarkPct))}>
                        {pct(year.benchmarkPct)}
                      </td>
                      <td className={clsx('px-2 py-1 text-right', tone(year.differencePts))}>
                        {t('bt.annual.points', { value: format.signed(year.differencePts, 1) })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-auto border-t px-3 py-1 font-sans text-title text-secondary">
                {t('bt.annual.note', {
                  count: data.positiveYears,
                  total: data.years.length,
                  best: data.bestMonthPct === null ? '—' : pct(data.bestMonthPct),
                  worst: data.worstMonthPct === null ? '—' : pct(data.worstMonthPct),
                })}
              </p>
            </>
          )}
        </QueryView>
      )}
    </Panel>
  )
}
