import { useTranslation } from 'react-i18next'
import {
  formatQuote,
  useDescribeCriteria,
  useDescribeEndClient,
  usePublishRfq,
} from '@/entities/rfq'
import { isApiError } from '@/shared/api'
import type { RfqPublicationDto, RfqRequestDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { SummaryDialog, type SummaryRow } from '@/shared/ui/SummaryDialog'

/** Window ②'s figures from the server, and the key of the publication they open. */
export interface PublishWindowState {
  summary: RfqPublicationDto
  /** One per window: a double click on its button publishes once. */
  key: string
}

interface PublishWindowProps {
  state: PublishWindowState | null
  /** "Edit the request", Escape: back to the form as it was. */
  onBack: () => void
  onPublished: (request: RfqRequestDto) => void
}

/**
 * Window ② (seventh version, screen 22c, point 3; ROADMAP decisions 67 and 68): the request as
 * CMarket.Api will publish it, the traders and organisations who will see it, and the only button
 * that publishes. Its token holds 10 minutes and for the draft as it was saved: past them, or once
 * the draft changed elsewhere, the server refuses (409) and the trader checks the request again.
 */
export function PublishWindow({ state, onBack, onPublished }: PublishWindowProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const describe = useDescribeCriteria()
  const describeClient = useDescribeEndClient()
  const publish = usePublishRfq()
  const summary = state?.summary
  const refused = publish.error
  const error = refused
    ? isApiError(refused, 409) && refused.problem.title === 'Request not confirmed'
      ? t('rfqEntry.publish.expired')
      : refused.message
    : undefined

  const rows: SummaryRow[] = summary
    ? [
        {
          label: t('rfqEntry.publish.side'),
          value: t(`rfqTrading.sideUpper.${summary.side}`),
          tone: summary.side === 'buy' ? 'up' : 'down',
        },
        summary.criteria
          ? { label: t('rfqEntry.publish.criteria'), value: describe(summary.criteria).short }
          : {
              label: t('rfqEntry.publish.security'),
              value: summary.security?.code ?? '',
              tone: 'accent',
            },
        ...(summary.criteria
          ? [{ label: t('rfqEntry.publish.eligible'), value: summary.criteria.eligible }]
          : []),
        ...(summary.security?.ciu
          ? [{ label: t('rfqRules.ciu'), value: summary.security.ciu }]
          : []),
        {
          label: t('rfqEntry.publish.nominal'),
          value: `${format.number(summary.faceAmount, 0)} XAF`,
        },
        {
          label: t('rfqEntry.publish.quoteIn'),
          value: t(`rfqTrading.quoteType.${summary.quoteType}`),
        },
        { label: t('rfqEntry.publish.settlement'), value: format.isoDate(summary.settlementDate) },
        {
          label: t('rfqEntry.publish.duration'),
          value: t('rfqTrading.newRequest.minutes', { count: summary.durationSeconds / 60 }),
        },
        {
          label: t('rfqEntry.publish.svt'),
          value: `${t('rfqEntry.summary.svtNamed', { name: summary.svt.name })} ✓`,
        },
        ...(summary.endClient
          ? [{ label: t('rfqRules.endClient.title'), value: describeClient(summary.endClient) }]
          : []),
        {
          label: t('rfqEntry.publish.anonymous'),
          value: t(summary.anonymous ? 'rfqTrading.newRequest.yes' : 'rfqTrading.newRequest.no'),
        },
        ...(summary.minResponderCompletion !== null
          ? [{ label: t('rfqEntry.publish.minimum'), value: `${summary.minResponderCompletion}%` }]
          : []),
        ...(summary.excludeNewcomers
          ? [
              {
                label: t('rfqEntry.publish.newcomers'),
                value: t('rfqEntry.publish.newcomersExcluded'),
              },
            ]
          : []),
        {
          label: t('rfqEntry.publish.visibleTo'),
          value:
            summary.audience.traders === 0
              ? t('rfqEntry.publish.nobody')
              : `${t('rfqEntry.publish.traders', { count: summary.audience.traders })} ${t(
                  'rfqEntry.publish.organizations',
                  { count: summary.audience.organizations },
                )}`,
        },
        ...(summary.reference
          ? [
              {
                label: t('rfqEntry.publish.reference'),
                value: `${formatQuote(summary.reference.price, locale)} · ${format.number(summary.reference.ratePct, 2)}%`,
                tone: 'info' as const,
              },
            ]
          : []),
      ]
    : []

  const back = () => {
    publish.reset()
    onBack()
  }

  return (
    <SummaryDialog
      open={state !== null}
      title={t('rfqEntry.publish.title')}
      intro={t('rfqEntry.publish.intro')}
      rows={rows}
      notice={t('rfqEntry.publish.notice')}
      backLabel={t('rfqEntry.publish.edit')}
      confirmLabel={t('rfqEntry.publish.confirm')}
      busy={publish.isPending}
      error={error}
      footnote={t('rfqEntry.publish.footnote')}
      onBack={back}
      onConfirm={() =>
        state &&
        publish.mutate(
          {
            id: state.summary.draftId,
            confirmationId: state.summary.confirmationId,
            key: state.key,
          },
          {
            onSuccess: (request) => {
              publish.reset()
              onPublished(request)
            },
          },
        )
      }
    />
  )
}
