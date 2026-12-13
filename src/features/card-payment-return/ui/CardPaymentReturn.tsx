import { useQueryClient } from '@tanstack/react-query'
import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { libraryKeys } from '@/entities/publication'
import { sessionKeys } from '@/entities/session'
import {
  isPaymentId,
  paymentEndKey,
  useCancelPayment,
  usePaymentById,
} from '@/entities/subscription'
import { walletKeys } from '@/entities/wallet'
import { isApiError } from '@/shared/api'
import type { PaymentDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { useSearchParamsUpdate, withParams } from '@/shared/routes/useSearchParamsUpdate'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'

/** After this long without an answer, the payer hears that Stripe takes longer than usual. */
const SLOW_MS = 30_000

/**
 * The payer back from Stripe's page after paying a plan or a publication by card (ROADMAP step
 * 88): `?payment=<id>` on the page they left, `&cancelled=1` when they came back without paying,
 * which cancels the payment first (a card paid there anyway tops up the balance). The payment is
 * asked until the balance has paid it or it ended; once confirmed, the session, the balance and the
 * publication are read again. Closing takes the parameters off the address, the page staying as it
 * was. Mounted once by the app shell.
 */
export function CardPaymentReturn() {
  const { t } = useTranslation()
  const [params, update] = useSearchParamsUpdate()
  const raw = params.get('payment')
  const cancelled = params.get('cancelled') === '1'
  const id = isPaymentId(raw) ? raw : null
  const cancel = useCancelPayment()
  const asked = useRef<string | null>(null)
  useEffect(() => {
    if (!cancelled || id === null || asked.current === id) return
    asked.current = id
    cancel.mutate(id)
  }, [cancelled, id, cancel])
  // Cancelled, the payment is read once the cancellation answered: it may have been paid first.
  const payment = usePaymentById(cancelled && !(cancel.isSuccess || cancel.isError) ? null : id)
  const close = () => update((current) => withParams(current, { payment: '', cancelled: '' }))
  if (raw === null) return null
  return (
    <Dialog open onClose={close} title={t('cardPayment.title')} width={440}>
      <DialogBody>
        {id === null || isApiError(payment.error, 404) ? (
          <Message tone="down">{t('cardPayment.unknown')}</Message>
        ) : payment.error ? (
          <Message tone="down">{payment.error.message}</Message>
        ) : (
          <Outcome payment={payment.data} />
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" onClick={close}>
          {t('common.close')}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

function Outcome({ payment }: { payment: PaymentDto | undefined }) {
  const { t } = useTranslation()
  const format = useFormat()
  const queryClient = useQueryClient()
  const [slow, setSlow] = useState(false)
  const confirmed = payment?.status === 'confirmed'
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), SLOW_MS)
    return () => window.clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (!confirmed || !payment) return
    void queryClient.invalidateQueries({ queryKey: walletKeys.all })
    if (payment.purpose === 'subscription')
      void queryClient.invalidateQueries({ queryKey: sessionKeys.me })
    else if (payment.publicationId) {
      void queryClient.invalidateQueries({ queryKey: libraryKeys.detail(payment.publicationId) })
      void queryClient.invalidateQueries({ queryKey: libraryKeys.lists() })
    }
    // Once, as the payment is confirmed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmed])

  if (confirmed)
    return (
      <Message tone="up">
        {payment.purpose === 'subscription'
          ? t('cardPayment.confirmedPlan')
          : t('cardPayment.confirmedPublication')}
      </Message>
    )
  if (payment?.status === 'failed') {
    const ended = paymentEndKey(payment)
    return <Message tone="down">{ended ? t(ended) : t('cardPayment.ended.failed')}</Message>
  }
  return (
    <div className="flex flex-col gap-2">
      <p role="status" className="flex items-center gap-2 font-sans text-data">
        <LoaderCircle
          aria-hidden
          className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
        />
        {t('cardPayment.confirming', {
          amount: t('wallet.xaf', { amount: format.number(payment?.amount ?? 0, 0) }),
        })}
      </p>
      {slow && <p className="font-sans text-data text-secondary">{t('cardPayment.slow')}</p>}
    </div>
  )
}

function Message({ tone, children }: { tone: 'up' | 'down'; children: string }) {
  const Icon = tone === 'up' ? CircleCheck : CircleX
  return (
    <p
      role={tone === 'down' ? 'alert' : 'status'}
      className={`flex items-start gap-2 font-sans text-data ${tone === 'up' ? 'text-up' : 'text-down'}`}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  )
}
