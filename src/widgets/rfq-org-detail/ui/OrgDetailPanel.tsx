import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import {
  formatFace,
  useDescribeCriteria,
  useDescribeEndClient,
  useDownloadRfqAgreements,
  useRfqRequest,
  useRfqTimeline,
} from '@/entities/rfq'
import { useCurrentUser } from '@/entities/session'
import type { RfqOrgRowDto, RfqTimelineEventDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { Button } from '@/shared/ui/form/Button'
import { Panel } from '@/shared/ui/Panel'
import { ScrollArea } from '@/shared/ui/ScrollArea'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'
import { DuplicateRfqButton } from '@/features/duplicate-rfq'
import { useTimelineText } from '../lib/useTimelineText'

interface OrgDetailPanelProps {
  /** The row picked in the list; null before one is. */
  row: RfqOrgRowDto | null
  /** Opens one's own request or draft in RFQ Trading. */
  onOpen: (row: RfqOrgRowDto) => void
}

/** The colour of a tracking line's dot and text, as the mockup's: the SVTs' amber, approvals green. */
const KIND_TONE: Partial<Record<RfqTimelineEventDto['kind'], string>> = {
  published: 'text-info',
  selectionConfirmed: 'text-accent-amber',
  sentToSvts: 'text-accent-amber',
  svtApproved: 'text-up',
  ticketSent: 'text-up',
  svtRejected: 'text-down',
  svtExpired: 'text-down',
  svtPending: 'text-accent-amber',
  cancelled: 'text-secondary',
  expired: 'text-secondary',
  agreementCancelled: 'text-down',
}

/**
 * Screen 22c's detail (spec: "Timestamped tracking (entry, publication, responses, selection, SVT
 * approvals, PDFs sent), agreements (counterparty, security, quantity, yield, SVT approvals);
 * buttons Open in RFQ Trading, Duplicate, Agreements PDF"; GET /rfq/{id}/timeline). Another
 * trader's request offers the PDF alone (ROADMAP decision 69); the CEO reads it the same way. The
 * Back Office and the Middle Office read its end client too (decision 100).
 */
export function OrgDetailPanel({ row, onOpen }: OrgDetailPanelProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const describe = useDescribeCriteria()
  const timeline = useRfqTimeline(row?.id ?? null)
  const download = useDownloadRfqAgreements()
  const text = useTimelineText()
  const describeClient = useDescribeEndClient()
  // A published request of a colleague: its end client, which the server gives the desk roles.
  const desk = useCurrentUser().deskRoles.some((role) => role !== 'signatory')
  const request = useRfqRequest(desk && row?.number && !row.mine ? row.id : null)
  const endClient = request.data?.id === row?.id ? request.data?.endClient : null

  if (!row)
    return (
      <Panel title={t('rfqOrg.detail.title')} code="RFQ ORG">
        <p className="p-2 font-sans text-label text-secondary">{t('rfqOrg.detail.none')}</p>
      </Panel>
    )

  const subject = row.security?.code ?? (row.criteria ? describe(row.criteria).short : '—')
  const headline = [
    row.side ? t(`rfqTrading.sideUpper.${row.side}`) : null,
    row.faceAmount === null ? null : `${format.number(row.faceAmount, 0)} XAF`,
    subject,
  ]
    .filter(Boolean)
    .join(' · ')
  const facts = [
    row.criteria && row.criteria.countries.length > 0
      ? t('rfqOrg.detail.countries', { countries: row.criteria.countries.join(', ') })
      : null,
    row.trader.name,
    row.status === 'draft' && row.expiresAt
      ? t('rfqOrg.detail.keptUntil', { time: format.time(row.expiresAt) })
      : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const downloadPdf = () =>
    download.mutate(row.id, {
      onSuccess: (blob) => saveBlob(blob, `${row.number ?? row.id}-agreements.pdf`),
      onError: (error) => toast.error(t('rfqOrg.detail.pdfFailed', { message: error.message })),
    })

  return (
    <Panel
      title={
        row.number ? t('rfqOrg.detail.titleOf', { number: row.number }) : t('rfqOrg.detail.draft')
      }
      code="RFQ ORG"
      options={
        <span className="uppercase">
          {[
            t(row.mode === 'criteria' ? 'rfqOrg.detail.byCriteria' : 'rfqOrg.detail.bySecurity'),
            t(row.anonymous ? 'rfqOrg.detail.anonymous' : 'rfqOrg.detail.named'),
          ].join(' · ')}
        </span>
      }
      bodyClassName="flex flex-col"
    >
      <ScrollArea className="flex min-h-0 flex-1 flex-col gap-2 p-2">
        <div>
          <p className="font-semibold">{headline}</p>
          <p className="font-sans text-data text-secondary">{facts}</p>
          {endClient && (
            <p className="font-sans text-data text-secondary">
              {t('rfqOrg.detail.endClient', { client: describeClient(endClient) })}
            </p>
          )}
          {!row.mine && (
            <p className="font-sans text-data text-secondary">
              {t('rfqOrg.detail.readOnly', { name: row.trader.name })}
            </p>
          )}
        </div>
        <QueryView query={timeline}>
          {(tracking) => (
            <>
              <section aria-labelledby="rfq-org-tracking">
                <h3
                  id="rfq-org-tracking"
                  className="font-sans text-title font-semibold tracking-title text-accent-amber uppercase"
                >
                  {t('rfqOrg.detail.tracking')}
                </h3>
                <ol className="mt-1 flex flex-col gap-0.5">
                  {tracking.events.map((event, index) => (
                    <li
                      key={`${event.kind}-${index}`}
                      className="grid grid-cols-[112px_minmax(0,1fr)] gap-2 text-data"
                    >
                      <span className="flex items-center gap-1.5 text-secondary tabular-nums">
                        <span
                          aria-hidden
                          className={clsx('size-2 rounded-full bg-current', KIND_TONE[event.kind])}
                        />
                        {event.at
                          ? `${format.time(event.at, true)}${event.until ? ` → ${format.time(event.until)}` : ''}`
                          : t('rfqOrg.timeline.pending')}
                      </span>
                      <span className={clsx('font-sans', KIND_TONE[event.kind])}>
                        {text(event, locale)}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
              <section aria-labelledby="rfq-org-agreements">
                <h3
                  id="rfq-org-agreements"
                  className="font-sans text-title font-semibold tracking-title text-accent-amber uppercase"
                >
                  {t('rfqOrg.detail.agreements')}
                </h3>
                {tracking.agreements.length === 0 ? (
                  <p className="font-sans text-data text-secondary">
                    {t('rfqOrg.detail.noAgreement')}
                  </p>
                ) : (
                  <table className="mt-1 w-full text-data">
                    <thead>
                      <tr className="text-secondary">
                        <th scope="col" className="py-0.5 text-left font-normal">
                          {t('rfqOrg.detail.columns.counterparty')}
                        </th>
                        <th scope="col" className="py-0.5 text-left font-normal">
                          {t('rfqOrg.detail.columns.security')}
                        </th>
                        <th scope="col" className="py-0.5 text-right font-normal">
                          {t('rfqOrg.detail.columns.quantity')}
                        </th>
                        <th scope="col" className="py-0.5 text-right font-normal">
                          {t('rfqOrg.detail.columns.yield')}
                        </th>
                        <th scope="col" className="py-0.5 text-right font-normal">
                          {t('rfqOrg.detail.columns.svt')}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {tracking.agreements.map((agreement) => (
                        <tr key={agreement.id}>
                          <td className="py-0.5">{agreement.counterparty.organization}</td>
                          <td className="py-0.5 text-accent-amber">{agreement.security.code}</td>
                          <td className="py-0.5 text-right tabular-nums">
                            {formatFace(agreement.faceAmount, locale)}
                          </td>
                          <td className="py-0.5 text-right tabular-nums">
                            {format.percent(agreement.ratePct, 2, false)}
                          </td>
                          <td
                            className={clsx(
                              'py-0.5 text-right tabular-nums',
                              agreement.approved === agreement.approvals
                                ? 'text-up'
                                : 'text-accent-amber',
                            )}
                            title={t('rfqOrg.detail.approvals', {
                              approved: agreement.approved,
                              approvals: agreement.approvals,
                            })}
                          >
                            {`${agreement.approved}/${agreement.approvals}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </>
          )}
        </QueryView>
      </ScrollArea>
      <div className="flex shrink-0 gap-2 border-t p-2">
        {row.mine && (
          <>
            <Button
              variant="secondary"
              className="flex-1 border-accent-amber text-accent-amber"
              onClick={() => onOpen(row)}
            >
              {t('rfqOrg.detail.open')}
            </Button>
            <DuplicateRfqButton id={row.id} number={row.number} />
          </>
        )}
        <Button
          variant="secondary"
          className="flex-1"
          busy={download.isPending}
          disabled={!timeline.data?.agreements.some((agreement) => agreement.hasTicket)}
          title={t('rfqOrg.detail.noPdf')}
          onClick={downloadPdf}
        >
          {t('rfqOrg.detail.pdf')}
        </Button>
      </div>
    </Panel>
  )
}
