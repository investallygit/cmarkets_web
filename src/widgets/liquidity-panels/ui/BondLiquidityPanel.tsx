import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { billions, useLiquidityBonds } from '@/entities/liquidity'
import type { LiquidityPeriod } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { ScoreBar } from './ScoreBar'
import { SelectableRow } from './SelectableRow'

const COLUMNS = ['trades', 'nominal', 'days', 'gap'] as const

/**
 * LIQ's government securities and bonds (screen 38), ranked by score: CMarket's RFQ for the
 * government securities (its agreements concluded, approved by both SVTs) or BVMAC for its bonds
 * (each session with a volume a trade at the fixing); the nominal traded in billions, the days
 * with a trade, the average gap between prices in bp. API /liquidity/bonds.
 */
export function BondLiquidityPanel({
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
  const bonds = useLiquidityBonds(months)

  return (
    <Panel
      title={t('liq.bonds.title')}
      code="LIQ"
      options={t('liq.bonds.options')}
      bodyClassName="flex flex-col"
    >
      <QueryView
        query={bonds}
        isEmpty={(data) => data.items.length === 0}
        emptyMessage={bonds.data?.asOf ? t('liq.bonds.empty') : t('liq.notYet')}
      >
        {(data) => (
          <table className="w-full font-mono text-data">
            <thead>
              <tr className="text-title text-secondary">
                <th scope="col" className="px-2 py-1 text-left font-sans font-normal">
                  {t('liq.bonds.security')}
                </th>
                <th scope="col" className="px-2 py-1 text-left font-sans font-normal">
                  {t('liq.bonds.market')}
                </th>
                {COLUMNS.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="px-2 py-1 text-right font-sans font-normal"
                  >
                    {t(`liq.bonds.${column}`)}
                  </th>
                ))}
                <th scope="col" className="px-2 py-1 text-right font-sans font-normal">
                  {t('liq.bonds.score')}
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
                  <td
                    className={clsx(
                      'px-2 py-1',
                      item.market === 'rfq' ? 'text-info' : 'text-secondary',
                    )}
                  >
                    {t(`liq.bonds.markets.${item.market}`)}
                  </td>
                  <td className="px-2 py-1 text-right">{format.number(item.trades, 0)}</td>
                  <td className="px-2 py-1 text-right">
                    {format.number(billions(item.nominal), 1)}
                  </td>
                  <td className="px-2 py-1 text-right whitespace-nowrap">
                    {item.sessionsTraded} / {item.sessions}
                  </td>
                  <td className="px-2 py-1 text-right">
                    {item.priceGapBp === null ? '—' : format.number(item.priceGapBp, 0)}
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
        {t('liq.bonds.note')}
      </p>
    </Panel>
  )
}
