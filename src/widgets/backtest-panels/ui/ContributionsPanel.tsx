import { useTranslation } from 'react-i18next'
import { useBacktestContributions } from '@/entities/backtest'
import type { BacktestContributionDto, BacktestDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelEmpty } from '@/shared/ui/StatusViews'

/**
 * BT's contribution by holding (screen 39): each holding's target weight, annualised return,
 * volatility and contribution in points, which add up to the strategy's annualised return; a cash
 * line for what the strategy held out of the market; the currency conversion, the turnover a
 * rebalancing and the costs a year. API GET /backtests/{id}/contributions.
 */
export function ContributionsPanel({ backtest }: { backtest: BacktestDto | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const done = backtest?.status === 'done'
  const contributions = useBacktestContributions(backtest?.id ?? null, done)
  const pct = (value: number | null, decimals = 2) =>
    value === null ? '—' : format.percent(value, decimals, false)
  const label = (item: BacktestContributionDto) =>
    item.kind === 'cash'
      ? t('bt.contributions.cash')
      : item.kind === 'index'
        ? item.code
        : `${item.code} · ${item.name}`
  const foreign =
    backtest?.holdings.some((holding) => holding.currency !== backtest.currency) ?? false

  return (
    <Panel
      title={t('bt.contributions.title')}
      code="BT"
      options={t('bt.contributions.options')}
      bodyClassName="flex flex-col"
    >
      {!done ? (
        <PanelEmpty message={t(backtest ? 'bt.value.waiting' : 'bt.value.none')} />
      ) : (
        <QueryView query={contributions}>
          {(data) => (
            <>
              <table className="w-full font-mono text-data">
                <thead>
                  <tr className="text-title text-secondary">
                    <th scope="col" className="px-2 py-1 text-left font-sans font-normal">
                      {t('bt.contributions.holding')}
                    </th>
                    {(['weight', 'return', 'volatility', 'contribution'] as const).map((column) => (
                      <th
                        key={column}
                        scope="col"
                        className="px-2 py-1 text-right font-sans font-normal"
                      >
                        {t(`bt.contributions.${column}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={`${item.kind}:${item.id}`} className="border-t">
                      <th
                        scope="row"
                        className="truncate px-2 py-1 text-left font-normal text-accent-amber"
                      >
                        {label(item)}
                      </th>
                      <td className="px-2 py-1 text-right text-primary">
                        {item.kind === 'cash' ? '—' : pct(item.weightPct, 0)}
                      </td>
                      <td className="px-2 py-1 text-right text-primary">
                        {pct(item.annualReturnPct)}
                      </td>
                      <td className="px-2 py-1 text-right text-secondary">
                        {pct(item.volatilityPct, 1)}
                      </td>
                      <td
                        className={
                          item.contributionPct !== null && item.contributionPct < 0
                            ? 'px-2 py-1 text-right text-down'
                            : 'px-2 py-1 text-right text-up'
                        }
                      >
                        {item.contributionPct === null
                          ? '—'
                          : t('bt.annual.points', {
                              value: format.number(item.contributionPct, 2),
                            })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-auto flex flex-col gap-0.5 border-t px-3 py-1 font-sans text-title text-secondary">
                {foreign && <p>{t('bt.contributions.fx', { currency: data.currency })}</p>}
                <p>
                  {t('bt.contributions.turnover', {
                    turnover: pct(data.averageTurnoverPct, 1),
                    costs: pct(data.costsPerYearPct, 2),
                  })}
                </p>
                <p className="text-warning">{t('bt.contributions.source')}</p>
              </div>
            </>
          )}
        </QueryView>
      )}
    </Panel>
  )
}
