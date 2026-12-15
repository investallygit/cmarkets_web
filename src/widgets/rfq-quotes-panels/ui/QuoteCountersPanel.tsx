import { useTranslation } from 'react-i18next'
import { formatFace } from '@/entities/rfq'
import { useSvtQuoteSummary } from '@/entities/svt-quote'
import { useFormat, useLocale } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * Screen 45's counters (spec: "Lines quoted out of live lines, firm and indicative quotes,
 * contributing SVTs, average spread of firm quotes against the reference spread, amount dealt on
 * quotes today"): a BTA's spread in bp, an OTA's in cents, each beside the BEAC's reference.
 */
export function QuoteCountersPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const summary = useSvtQuoteSummary()
  return (
    <Panel title={t('panels.rfqQuoteCounters')} code="RFQ QTE">
      <QueryView query={summary}>
        {(counters) => {
          const spread = (value: number | null, unit: string) =>
            value === null ? '—' : `${format.number(value, 0)} ${unit}`
          const tiles = [
            {
              label: t('rfqQuotes.counters.lines'),
              value: format.number(counters.linesQuoted, 0),
              note: t('rfqQuotes.counters.ofLive', { count: counters.liveLines }),
            },
            {
              label: t('rfqQuotes.counters.firm'),
              value: format.number(counters.firm, 0),
              tone: 'text-up',
            },
            {
              label: t('rfqQuotes.counters.indicative'),
              value: format.number(counters.indicative, 0),
            },
            {
              label: t('rfqQuotes.counters.svts'),
              value: format.number(counters.svts, 0),
              tone: 'text-info',
              note: t('rfqQuotes.counters.brokers', { count: counters.brokers }),
            },
            {
              label: t('rfqQuotes.counters.spread'),
              value: `${spread(counters.averageSpreadBp, 'bp')} / ${spread(counters.averageSpreadCents, 'c')}`,
              tone: 'text-accent-amber',
              note: t('rfqQuotes.counters.reference', {
                bp: format.number(counters.referenceSpreadBp, 0),
                cents: format.number(counters.referenceSpreadCents, 0),
              }),
            },
            {
              label: t('rfqQuotes.counters.dealt'),
              value: counters.dealtToday > 0 ? formatFace(counters.dealtToday, locale) : '0',
            },
          ]
          return (
            <dl className="grid h-full grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 xl:grid-cols-6">
              {tiles.map((tile) => (
                <div key={tile.label} className="flex flex-col justify-center bg-panel px-3 py-1.5">
                  <dt className="font-sans text-title text-secondary uppercase">{tile.label}</dt>
                  <dd className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span
                      className={`font-mono text-figure whitespace-nowrap tabular-nums ${tile.tone ?? 'text-primary'}`}
                    >
                      {tile.value}
                    </span>
                    {tile.note && (
                      <span className="font-mono text-caption whitespace-nowrap text-secondary">
                        {tile.note}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )
        }}
      </QueryView>
    </Panel>
  )
}
