import { useTranslation } from 'react-i18next'
import { usePostTradeSummary } from '@/entities/post-trade'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

interface Tile {
  label: string
  value: number
  tone?: string
  note?: string | null
  noteTone?: string
}

/**
 * Screen 46's counters (spec: "Agreements awaiting back-office confirmation, instructions to issue,
 * unmatched instructions, agreements settled over 7 days, statement breaks with their deadline,
 * contract notes to send"): the reader's own side awaiting its confirmation, those past the
 * deadline, the delivery fails; with ROADMAP step 96 the statements' breaks not resolved, the next
 * deadline or those past it, and the third-party agreements whose contract note is not sent.
 */
export function PostTradeCountersPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const summary = usePostTradeSummary()
  return (
    <Panel title={t('panels.rfqPostTradeCounters')} code="RFQ PTM">
      <QueryView query={summary}>
        {(counters) => {
          const tiles: Tile[] = [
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
            {
              label: t('rfqReconciliation.counters.breaks'),
              value: counters.openBreaks,
              tone:
                counters.overdueBreaks > 0
                  ? 'text-down'
                  : counters.openBreaks > 0
                    ? 'text-accent-amber'
                    : undefined,
              note:
                counters.overdueBreaks > 0
                  ? t('rfqReconciliation.counters.overdueBreaks', { count: counters.overdueBreaks })
                  : counters.nextBreakDeadline
                    ? t('rfqReconciliation.counters.nextDeadline', {
                        date: format.isoDate(counters.nextBreakDeadline),
                      })
                    : null,
              noteTone: counters.overdueBreaks > 0 ? 'text-down' : 'text-accent-amber',
            },
            {
              label: t('rfqReconciliation.counters.notes'),
              value: counters.contractNotesToSend,
              tone: counters.contractNotesToSend > 0 ? 'text-accent-amber' : undefined,
            },
          ]
          return (
            <dl className="grid h-full grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4 xl:grid-cols-7">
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
                      <span
                        className={`font-mono text-caption whitespace-nowrap ${tile.noteTone ?? 'text-down'}`}
                      >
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
