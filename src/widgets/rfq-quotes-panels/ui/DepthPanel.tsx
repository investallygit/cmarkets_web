import { useTranslation } from 'react-i18next'
import { formatFace, formatQuote } from '@/entities/rfq'
import { useSvtQuoteDepth } from '@/entities/svt-quote'
import { useFormat, useLocale } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * Screen 45's depth (spec: "All quotes on the selected line, CMarket fair value, last three
 * agreements on the line"): each quote's bid and offer with the yield it makes at T+2; the fair
 * value from BS's daily calculation on the CEMAC curve (ROADMAP decision 106).
 */
export function DepthPanel({ securityId }: { securityId: string | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const depth = useSvtQuoteDepth(securityId)
  const yieldOf = (value: number | null) => (value === null ? '—' : `${format.number(value, 2)} %`)

  if (!securityId)
    return (
      <Panel title={t('panels.rfqQuoteDepth')} code="RFQ QTE">
        <p className="p-3 text-data text-secondary">{t('rfqQuotes.depth.pick')}</p>
      </Panel>
    )
  return (
    <Panel
      title={
        depth.data
          ? t('rfqQuotes.depth.title', { security: depth.data.security.code })
          : t('panels.rfqQuoteDepth')
      }
      code="RFQ QTE"
      options={
        depth.data?.fairValue && (
          <span className="font-mono text-data text-secondary normal-case">
            {t('rfqQuotes.depth.fairValue', {
              value:
                depth.data.security.instrument === 'BTA'
                  ? `${formatQuote(depth.data.fairValue.ratePct, locale)} %`
                  : formatQuote(depth.data.fairValue.price, locale),
            })}
          </span>
        )
      }
    >
      <QueryView query={depth}>
        {(line) => (
          <div className="flex flex-col gap-3 p-2 font-mono text-data">
            <table className="w-full">
              <caption className="sr-only">{t('rfqQuotes.depth.quotes')}</caption>
              <thead className="text-left text-label text-secondary uppercase">
                <tr>
                  <th className="font-normal">{t('rfqQuotes.columns.svt')}</th>
                  <th className="font-normal">{t('rfqQuotes.columns.type')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.columns.bid')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.depth.yield')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.columns.ask')}</th>
                  <th className="text-right font-normal">{t('rfqQuotes.depth.yield')}</th>
                </tr>
              </thead>
              <tbody>
                {line.quotes.map((quote) => (
                  <tr key={quote.id}>
                    <td className={quote.svt.kind === 'brokerageFirm' ? 'text-accent-amber' : ''}>
                      {quote.svt.name}
                    </td>
                    <td className={quote.firm ? 'text-up' : 'text-secondary'}>
                      {t(
                        quote.firm ? 'rfqQuotes.type.firmShort' : 'rfqQuotes.type.indicativeShort',
                      )}
                    </td>
                    <td className="text-right text-up tabular-nums">
                      {formatQuote(quote.bid, locale)}
                    </td>
                    <td className="text-right tabular-nums">{yieldOf(quote.bidYieldPct)}</td>
                    <td className="text-right text-down tabular-nums">
                      {formatQuote(quote.ask, locale)}
                    </td>
                    <td className="text-right tabular-nums">{yieldOf(quote.askYieldPct)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <section aria-labelledby="rfq-quote-last">
              <h3
                id="rfq-quote-last"
                className="mb-1 font-sans text-title text-accent-amber uppercase"
              >
                {t('rfqQuotes.depth.last')}
              </h3>
              {line.lastAgreements.length === 0 ? (
                <p className="text-secondary">{t('rfqQuotes.depth.none')}</p>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {line.lastAgreements.map((trade) => (
                    <li
                      key={trade.at}
                      className="grid grid-cols-[auto_1fr_1fr_auto] gap-3 text-secondary"
                    >
                      <span className="tabular-nums">{`${format.dayMonth(trade.at)} ${format.time(trade.at)}`}</span>
                      <span className="text-right text-primary tabular-nums">
                        {formatFace(trade.faceAmount, locale)}
                      </span>
                      <span className="text-right text-primary tabular-nums">
                        {line.security.instrument === 'BTA'
                          ? `${formatQuote(trade.ratePct, locale)} %`
                          : formatQuote(trade.price, locale)}
                      </span>
                      <span>{t(`rfqQuotes.depth.origin.${trade.origin}`)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </QueryView>
    </Panel>
  )
}
