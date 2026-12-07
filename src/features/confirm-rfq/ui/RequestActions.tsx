import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatFace, formatQuote, useCancelRfq, useConfirmRfq } from '@/entities/rfq'
import { isApiError } from '@/shared/api'
import type { RfqRequestDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { newIdempotencyKey } from '@/shared/lib/idempotencyKey'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Button } from '@/shared/ui/form/Button'
import { SummaryDialog, type SummaryRow } from '@/shared/ui/SummaryDialog'
import { toast } from '@/shared/ui/toast'

/**
 * "Confirm selection (3 agreements)" (spec, screen 22; API POST /rfq/{id}/confirm): the requester
 * confirms the selection at the version it was shown; when an answer changed meanwhile the server
 * refuses (409) and the screen shows the selection again, to be confirmed anew. No manual picking.
 * Two steps since the seventh version (screen 22c, point 4; ROADMAP decision 67): the button opens
 * window ② on the agreements selected (each one's counterparty, security, quantity, price or yield
 * and SVT, the average), whose own button confirms, once per key. The hub's RfqConfirmed may read
 * the request again before the answer comes: this button then leaves the screen, and mutate's own
 * callbacks with it. The request's promise still says how it went (as the SVTs' decisions do).
 */
export function ConfirmSelectionButton({ request }: { request: RfqRequestDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const confirm = useConfirmRfq()
  const [key, setKey] = useState<string | null>(null)
  const allocation = request.allocation
  const count = allocation?.agreements ?? 0
  const byYield = request.mode === 'criteria' || request.quoteType !== 'price'
  const quote = (price: number, ratePct: number) =>
    byYield ? `${format.number(ratePct, 2)}%` : formatQuote(price, locale)

  const rows: SummaryRow[] = allocation
    ? [
        ...allocation.lines.flatMap((line) => {
          const response = request.responses?.find((candidate) => candidate.id === line.responseId)
          if (!response || line.allocated <= 0) return []
          return [
            {
              label: `${line.rank}. ${response.responder.organization}`,
              value: t('rfqEntry.selection.line', {
                security: response.security?.code ?? request.security?.code ?? '',
                quantity: formatFace(line.allocated, locale),
                quote: quote(
                  response.price,
                  request.mode === 'criteria'
                    ? (response.yieldPct ?? response.ratePct)
                    : response.ratePct,
                ),
                svt: response.svt.name,
              }),
            },
          ]
        }),
        {
          label: t('rfqEntry.selection.total'),
          value: `${format.number(allocation.total, 0)} XAF`,
        },
        ...(allocation.averagePrice !== null || allocation.averageRatePct !== null
          ? [
              {
                label: t('rfqEntry.selection.average'),
                value: quote(allocation.averagePrice ?? 0, allocation.averageRatePct ?? 0),
                tone: 'info' as const,
              },
            ]
          : []),
      ]
    : []

  return (
    <>
      <Button
        variant="primary"
        disabled={!allocation || count === 0}
        onClick={() => {
          confirm.reset()
          setKey(newIdempotencyKey())
        }}
      >
        {t('rfqTrading.myRequest.confirm', { count })}
      </Button>
      <SummaryDialog
        open={key !== null}
        title={t('rfqEntry.selection.title')}
        intro={t('rfqEntry.selection.intro')}
        rows={rows}
        notice={t('rfqEntry.selection.notice')}
        backLabel={t('rfqEntry.selection.back')}
        confirmLabel={t('rfqEntry.selection.confirm')}
        busy={confirm.isPending}
        footnote={t('rfqEntry.selection.footnote')}
        onBack={() => setKey(null)}
        onConfirm={() =>
          allocation &&
          key &&
          void confirm
            .mutateAsync({ id: request.id, allocationVersion: allocation.version, key })
            .then(
              (confirmed) => {
                setKey(null)
                toast.success(
                  t('rfqTrading.myRequest.confirmed', {
                    number: confirmed.number,
                    count: confirmed.agreements.length,
                  }),
                )
              },
              (error: Error) => {
                setKey(null)
                if (isApiError(error, 409) && error.problem.title === 'Selection changed')
                  toast.error(t('rfqTrading.myRequest.changed'))
                else toast.error(error.message)
              },
            )
        }
      />
    </>
  )
}

/**
 * "Cancel request" (API POST /rfq/{id}/cancel): off the board, no agreement, after a confirmation.
 * Its toast follows the request's promise too: the hub's RfqClosed may take the button away first.
 */
export function CancelRfqButton({ request }: { request: RfqRequestDto }) {
  const { t } = useTranslation()
  const cancel = useCancelRfq()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {t('rfqTrading.myRequest.cancel')}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('rfqTrading.myRequest.cancelTitle')}
        message={t('rfqTrading.myRequest.cancelConfirm', { number: request.number })}
        confirmLabel={t('rfqTrading.myRequest.cancel')}
        tone="danger"
        busy={cancel.isPending}
        onConfirm={() =>
          void cancel.mutateAsync(request.id).then(
            () => {
              toast.success(t('rfqTrading.myRequest.cancelled', { number: request.number }))
              setOpen(false)
            },
            (error: Error) => toast.error(error.message),
          )
        }
      />
    </>
  )
}
