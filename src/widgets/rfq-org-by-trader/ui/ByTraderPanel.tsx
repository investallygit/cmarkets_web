import { useTranslation } from 'react-i18next'
import { CompletionRatio, formatFace, useRfqOrgByTrader } from '@/entities/rfq'
import type { RfqOrgCriteria } from '@/shared/api/contracts'
import { useLocale } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { ScrollArea } from '@/shared/ui/ScrollArea'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * Screen 22c's table by trader (spec: "Requests, concluded, nominal concluded and completion of
 * each trader over the period"; GET /rfq/org/by-trader): the organisation's Traders and Managers,
 * the most requests first, then the total with the organisation's completion as a requester.
 */
export function ByTraderPanel({ period }: { period: Pick<RfqOrgCriteria, 'from' | 'to'> }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const table = useRfqOrgByTrader(period)
  const head = 'px-2 py-1 text-right font-normal text-secondary first:text-left'
  const cell = 'px-2 py-1 text-right tabular-nums first:text-left'
  return (
    <Panel title={t('rfqOrg.byTrader.title')} code="RFQ ORG">
      <QueryView query={table}>
        {(byTrader) => (
          <ScrollArea className="flex min-h-0 flex-1 flex-col">
            <table className="w-full text-data">
              <thead className="sticky top-0 bg-panel-header">
                <tr>
                  <th scope="col" className={head}>
                    {t('rfqOrg.byTrader.columns.trader')}
                  </th>
                  <th scope="col" className={head}>
                    {t('rfqOrg.byTrader.columns.requests')}
                  </th>
                  <th scope="col" className={head}>
                    {t('rfqOrg.byTrader.columns.concluded')}
                  </th>
                  <th scope="col" className={head}>
                    {t('rfqOrg.byTrader.columns.nominal')}
                  </th>
                  <th scope="col" className={head}>
                    {t('rfqOrg.byTrader.columns.completion')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {byTrader.traders.map((line) => (
                  <tr key={line.trader.id}>
                    <th scope="row" className={`${cell} font-normal text-accent-amber`}>
                      {line.trader.name}
                    </th>
                    <td className={cell}>{line.requests}</td>
                    <td className={cell}>{line.concluded}</td>
                    <td className={cell}>{formatFace(line.nominalConcluded, locale)}</td>
                    <td className={cell}>
                      <CompletionRatio completion={line.completion} withCases={false} />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-border">
                <tr>
                  <th scope="row" className={`${cell} font-normal`}>
                    {t('rfqOrg.byTrader.total')}
                  </th>
                  <td className={cell}>{byTrader.requests}</td>
                  <td className={cell}>{byTrader.concluded}</td>
                  <td className={cell}>{formatFace(byTrader.nominalConcluded, locale)}</td>
                  <td className={cell}>
                    <CompletionRatio completion={byTrader.completion} withCases={false} />
                  </td>
                </tr>
              </tfoot>
            </table>
            <p className="mt-auto p-2 font-sans text-label text-secondary">
              {t('rfqOrg.byTrader.note')}
            </p>
          </ScrollArea>
        )}
      </QueryView>
    </Panel>
  )
}
