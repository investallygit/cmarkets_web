import { useTranslation } from 'react-i18next'
import { usePostTradeSummary } from '@/entities/post-trade'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * Screen 46's counters (spec: "Agreements awaiting back-office confirmation, instructions to issue,
 * unmatched instructions, agreements settled over 7 days"): the reader's own side awaiting its
 * confirmation, those past the deadline, and the delivery fails. The statement's breaks and the
 * contract notes come with ROADMAP step 96.
 */
export function PostTradeCountersPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const summary = usePostTradeSummary()
  return (
    <Panel title={t('panels.rfqPostTradeCounters')} code="RFQ PTM">
      <QueryView query={summary}>
        {(counters) => {
          const tiles = [
            {
              label: t('rfqPostTrade.counters.awaiting'),
              value: counters.awaitingConfirmation,
              tone: 'text-accent-amber',
              note:
                counters.overdue > 0
                  ? t('rfqPostTrade.counters.overdue', { count: counters.overdue })
                  : null,
            },
            {
              label: t('rfqPostTrade.counters.toIssue'),
              value: counters.toIssue,
              tone: 'text-info',
            },
            {
              label: t('rfqPostTrade.counters.unmatched'),
              value: counters.unmatched,
              tone: counters.unmatched > 0 ? 'text-down' : undefined,
            },
            {
              label: t('rfqPostTrade.counters.failed'),
              value: counters.failed,
              tone: counters.failed > 0 ? 'text-down' : undefined,
            },
            {
              label: t('rfqPostTrade.counters.settled'),
              value: counters.settledLast7Days,
              tone: 'text-up',
            },
          ]
          return (
            <dl className="grid h-full grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 xl:grid-cols-5">
              {tiles.map((tile) => (
                <div key={tile.label} className="flex flex-col justify-center bg-panel px-3 py-1.5">
                  <dt className="font-sans text-title text-secondary uppercase">{tile.label}</dt>
                  <dd className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span
                      className={`font-mono text-figure whitespace-nowrap tabular-nums ${tile.tone ?? 'text-primary'}`}
                    >
                      {format.number(tile.value, 0)}
                    </span>
                    {tile.note && (
                      <span className="font-mono text-caption whitespace-nowrap text-down">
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
