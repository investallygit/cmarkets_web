import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { tradingClosedNote } from '@/entities/rfq'
import { useSvtQuoteDesk } from '@/entities/svt-quote'
import { DealForm } from '@/features/deal-svt-quote'
import type { SvtQuoteDto } from '@/shared/api/contracts'
import { rfqPath } from '@/shared/routes/paths'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * Screen 45's deal panel (right, top): the firm quote picked, dealt at its posted price by a
 * trader with a confirmed SVT; otherwise what keeps the reader from dealing on it.
 */
export function DealPanel({ quote }: { quote: SvtQuoteDto | null }) {
  const { t } = useTranslation()
  const desk = useSvtQuoteDesk()
  return (
    <Panel title={t('panels.rfqQuoteDeal')} code="RFQ QTE">
      <QueryView query={desk}>
        {(reader) => {
          const note = !quote
            ? t('rfqQuotes.deal.pick')
            : !quote.firm
              ? t('rfqQuotes.deal.indicative')
              : quote.mine
                ? t('rfqQuotes.deal.mine')
                : !reader.canDeal
                  ? t(tradingClosedNote(reader.closed) ?? 'rfqQuotes.deal.readOnly')
                  : null
          if (note || !quote)
            return (
              <div className="flex flex-col gap-2 p-3 text-data">
                <p className="text-secondary">{note}</p>
                {quote && !quote.firm && (
                  <Link to={rfqPath(quote.security.id)} className="text-info hover:underline">
                    {t('rfqQuotes.deal.requestQuotes', { security: quote.security.code })}
                  </Link>
                )}
              </div>
            )
          // A new form for each quote picked.
          return (
            <div className="p-3">
              <DealForm key={quote.id} quote={quote} desk={reader} />
            </div>
          )
        }}
      </QueryView>
    </Panel>
  )
}
