import { useQueryClient } from '@tanstack/react-query'
import { CircleCheck, LoaderCircle, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePendingPurchases, usePurchase } from '@/entities/publication'
import {
  TransferInstructions,
  cardLimitsMissed,
  paymentEndKey,
  useCancelPayment,
  useOptionsAfterMove,
  usePaymentOptions,
} from '@/entities/subscription'
import { BalancePayment, useBalanceShortfall, walletKeys } from '@/entities/wallet'
import { isApiError } from '@/shared/api'
import type { LibraryPublicationDto, PaymentDto, PaymentMethod } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { isMobileMoneyNumber } from '@/shared/lib/phone'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { TextInput } from '@/shared/ui/form/TextInput'

interface PaymentDialogProps {
  open: boolean
  onClose: () => void
  publication: LibraryPublicationDto
  method: PaymentMethod
  amount: number
  /** The payment started, as last asked; followed even once the dialog is closed. */
  payment: PaymentDto | null
  onStarted: (payment: PaymentDto) => void
}

/**
 * Payment of a publication (spec section 10): POST /library/{id}/purchase creates the payment,
 * then the operator or the card network confirms it; mobile money paid by a transfer to CMarkets'
 * number shows where to send it, and may be cancelled before (ROADMAP step 81), as a bank transfer
 * to CMarkets' account does, which the payments team confirms within days (step 83). The balance
 * pays at once, or says what it lacks with the top-up form (step 84). A payment cancelled when
 * CMarkets' mobile money moved to the Payment Hub is not tried again: its method is gone (step 86).
 * The card goes to Stripe's page through the Payment Hub (step 88), within its limits, and back to
 * this page, where `CardPaymentReturn` says how it went.
 */
export function PaymentDialog({ open, onClose, ...payment }: PaymentDialogProps) {
  const { t } = useTranslation()
  return (
    <Dialog open={open} onClose={onClose} title={t(`purchase.titles.${payment.method}`)}>
      <PaymentSteps {...payment} onClose={onClose} />
    </Dialog>
  )
}

function PaymentSteps({
  publication,
  method,
  amount,
  payment,
  onStarted,
  onClose,
}: Omit<PaymentDialogProps, 'open'>) {
  const { t } = useTranslation()
  const format = useFormat()
  const queryClient = useQueryClient()
  const purchase = usePurchase(publication.id)
  const cancel = useCancelPayment()
  const finishFollowUp = usePendingPurchases((state) => state.finish)
  const options = usePaymentOptions().data
  const byTransfer = options?.mobileMoney === 'transfer'
  // Days to send a bank transfer before its payment expires (ROADMAP step 83).
  const bankDays = Math.round((options?.bankTransferWindowHours ?? 168) / 24)
  const [phone, setPhone] = useState('')
  const [submitted, setSubmitted] = useState(false)
  // Leaving for Stripe's page: the button stays busy until the page changes.
  const [redirecting, setRedirecting] = useState(false)
  const price = t('purchase.amount', { price: format.number(amount, 0) })
  const missing = useBalanceShortfall(amount)
  const balanceShort = method === 'balance' && missing !== 0
  // The card within the limits the Payment Hub takes (ROADMAP step 88).
  const cardLimits = method === 'card' ? cardLimitsMissed(options, amount) : null
  useOptionsAfterMove(payment)

  const phoneError =
    (submitted &&
      method === 'mobileMoney' &&
      !isMobileMoneyNumber(phone) &&
      t('purchase.phoneInvalid')) ||
    (isApiError(purchase.error, 400) && purchase.error.problem.errors?.phone?.[0]) ||
    null
  const failure = purchase.error && !isApiError(purchase.error, 400) ? purchase.error.message : null

  if (payment?.transfer && payment.status === 'pending') {
    return (
      <>
        <DialogBody>
          <TransferInstructions payment={payment} />
          {cancel.error && (
            <p role="alert" className="font-sans text-label text-down">
              {cancel.error.message}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            onClick={() =>
              cancel.mutate(payment.id, {
                onSuccess: (cancelled) => {
                  // A cancelled payment is no failure to announce: its follow-up stops here.
                  finishFollowUp(publication.id)
                  onStarted(cancelled)
                },
              })
            }
            busy={cancel.isPending}
          >
            {t('mobileMoney.cancel')}
          </Button>
          <Button variant="primary" onClick={onClose}>
            {t('purchase.continueReading')}
          </Button>
        </DialogFooter>
      </>
    )
  }

  if (payment?.status === 'failed' && payment.transfer?.ended === 'moved') {
    // The reader closes and pays from the balance, which the preview now offers alone.
    return (
      <>
        <DialogBody>
          <p role="alert" className="flex items-start gap-1.5 font-sans text-label text-down">
            <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            {t('mobileMoney.ended.moved')}
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="primary" onClick={onClose}>
            {t('common.close')}
          </Button>
        </DialogFooter>
      </>
    )
  }

  if (payment?.status === 'pending' || payment?.status === 'confirmed') {
    const confirmed = payment.status === 'confirmed'
    const Icon = confirmed ? CircleCheck : LoaderCircle
    return (
      <>
        <DialogBody className="flex-row items-start gap-2">
          <Icon
            aria-hidden
            className={
              confirmed
                ? 'mt-0.5 size-4 shrink-0 text-up'
                : 'mt-0.5 size-4 shrink-0 animate-spin text-info'
            }
          />
          <p role="status" className="font-sans text-label">
            {confirmed
              ? t('purchase.confirmed', { title: publication.title })
              : payment.method === 'mobileMoney'
                ? t('purchase.approveOnPhone', { price })
                : t('purchase.confirmingCard', { price })}
          </p>
        </DialogBody>
        <DialogFooter>
          <Button onClick={onClose}>{t('purchase.continueReading')}</Button>
        </DialogFooter>
      </>
    )
  }

  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (method === 'mobileMoney' && !isMobileMoneyNumber(phone)) return
        if (balanceShort || cardLimits) return
        purchase.mutate(
          {
            method,
            phone: method === 'mobileMoney' ? phone.trim() : null,
            // Stripe's page sends the reader back here (ROADMAP step 88).
            ...(method === 'card' ? { returnPath: window.location.pathname } : {}),
          },
          {
            onSuccess: (started) => {
              if (started.checkoutUrl) {
                setRedirecting(true)
                window.location.assign(started.checkoutUrl)
                return
              }
              if (started.method === 'balance')
                void queryClient.invalidateQueries({ queryKey: walletKeys.all })
              onStarted(started)
            },
          },
        )
      }}
    >
      <DialogBody>
        <p className="font-sans text-label">
          {t('purchase.summary', { title: publication.title, price })}
        </p>
        {method === 'mobileMoney' ? (
          <Field
            label={t('purchase.phone')}
            hint={byTransfer ? t('mobileMoney.phoneHint') : t('purchase.phoneHint')}
            error={phoneError}
          >
            <TextInput
              value={phone}
              onChange={setPhone}
              type="tel"
              autoComplete="tel"
              placeholder="+237 6 70 12 34 56"
              mono
            />
          </Field>
        ) : method === 'balance' ? (
          <BalancePayment amount={amount} hint={t('purchase.balanceHint')} />
        ) : method === 'transfer' ? (
          <p className="font-sans text-data text-secondary">
            {t('bankTransfer.purchaseHint', { days: bankDays })}
          </p>
        ) : cardLimits ? (
          <p role="alert" className="font-sans text-label text-down">
            {t('cardPayment.limits', {
              min: t('purchase.amount', { price: format.number(cardLimits.minAmount, 0) }),
              max: t('purchase.amount', { price: format.number(cardLimits.maxAmount, 0) }),
            })}
          </p>
        ) : (
          <p className="font-sans text-data text-secondary">{t('cardPayment.hintPublication')}</p>
        )}
        {method === 'mobileMoney' && byTransfer && (
          <p className="font-sans text-data text-secondary">{t('mobileMoney.purchaseHint')}</p>
        )}
        {payment?.status === 'failed' && (
          <p role="alert" className="flex items-start gap-1.5 font-sans text-label text-down">
            <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            {(() => {
              const ended = paymentEndKey(payment)
              return ended ? t(ended) : (payment.failureReason ?? t('purchase.failed'))
            })()}
          </p>
        )}
        {failure && (
          <p role="alert" className="font-sans text-label text-down">
            {failure}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          variant="primary"
          busy={purchase.isPending || redirecting}
          disabled={balanceShort || cardLimits !== null}
        >
          {payment?.status === 'failed'
            ? t('purchase.retry')
            : method === 'balance'
              ? t('purchase.payFromBalance', { price })
              : method === 'card'
                ? t('cardPayment.payByCard', { amount: price })
                : method === 'transfer' || (method === 'mobileMoney' && byTransfer)
                  ? t('mobileMoney.continue', { amount: price })
                  : t('purchase.pay', { price })}
        </Button>
      </DialogFooter>
    </form>
  )
}
