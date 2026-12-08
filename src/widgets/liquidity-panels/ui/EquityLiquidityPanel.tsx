import { useTranslation } from 'react-i18next'
import { millions, useLiquidityEquities } from '@/entities/liquidity'
import type { LiquidityPeriod } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { ScoreBar } from './ScoreBar'
import { SelectableRow } from './SelectableRow'

const COLUMNS = ['sector', 'sessions', 'volume', 'value', 'turnover', 'impact', 'for100'] as const

/**
 * LIQ's BVMAC shares (screen 38), ranked by score: the sessions with a trade, the average volume
 * and value a session, the free float's turnover (— without one), the price impact in bp a
 * million, the sessions to trade XAF 100 M at 25% of the value, the score. A share's code shows it
 * in the calculator and the chart. API /liquidity/equities.
 */
export function EquityLiquidityPanel({
  months,
  selected,
  onSelect,
}: {
  months: LiquidityPeriod
  selected: string | null
  onSelect?: (securityId: string) => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const equities = useLiquidityEquities(months)
  const none = '—'

  return (
    <Panel
      title={t('liq.equities.title')}
      code="LIQ"
      options={t('liq.rankedByScore')}
      bodyClassName="flex flex-col"
    >
      <QueryView
        query={equities}
        isEmpty={(data) => data.items.length === 0}
        emptyMessage={t('liq.notYet')}
      >
        {(data) => (
          <table className="w-full font-mono text-data">
            <thead>
              <tr className="text-title text-secondary">
                <th scope="col" className="px-2 py-1 text-left font-sans font-normal">
                  {t('liq.equities.security')}
                </th>
                {COLUMNS.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className={
                      column === 'sector'
                        ? 'px-2 py-1 text-left font-sans font-normal'
                        : 'px-2 py-1 text-right font-sans font-normal'
                    }
                  >
                    {t(`liq.equities.${column}`)}
                  </th>
                ))}
                <th scope="col" className="px-2 py-1 text-right font-sans font-normal">
                  {t('liq.equities.score')}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <SelectableRow
                  key={item.securityId}
                  code={item.code}
                  name={item.name}
                  selected={item.securityId === selected}
                  onSelect={onSelect && (() => onSelect(item.securityId))}
                >
                  <td className="px-2 py-1 font-sans text-secondary">{item.sector}</td>
                  <td className="px-2 py-1 text-right whitespace-nowrap">
                    {item.sessionsTraded} / {item.sessions}
                  </td>
                  <td className="px-2 py-1 text-right">{format.number(item.averageVolume, 0)}</td>
                  <td className="px-2 py-1 text-right">
                    {format.number(millions(item.averageValue), 1)}
                  </td>
                  <td className="px-2 py-1 text-right">
                    {item.freeFloatTurnoverPct === null
                      ? none
                      : format.percent(item.freeFloatTurnoverPct, 1, false)}
                  </td>
                  <td className="px-2 py-1 text-right">
                    {item.impactBp === null ? none : format.number(item.impactBp, 1)}
                  </td>
                  <td className="px-2 py-1 text-right">
                    {item.sessionsFor100M === null ? none : format.number(item.sessionsFor100M, 0)}
                  </td>
                  <td className="px-2 py-1 text-right">
                    <ScoreBar score={item.score} />
                  </td>
                </SelectableRow>
              ))}
            </tbody>
          </table>
        )}
      </QueryView>
      <p className="mt-auto border-t px-3 py-1 font-sans text-title text-secondary">
        {t('liq.equities.note')}
      </p>
    </Panel>
  )
}
