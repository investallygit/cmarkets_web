import { useQueryClient } from '@tanstack/react-query'
import { CircleCheck, LoaderCircle, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlanName } from '@/entities/subscription'
import { sessionKeys } from '@/entities/session'
import {
  CHECKOUT_METHODS,
  TransferInstructions,
  cardLimitsMissed,
  offeredMethods,
  paymentEndKey,
  useCancelPayment,
  useCheckout,
  useCheckoutProration,
  useOptionsAfterMove,
  usePaymentOptions,
  useSubscription,
  useSubscriptionPayment,
} from '@/entities/subscription'
import { BalancePayment, useBalanceShortfall, walletKeys } from '@/entities/wallet'
import { isApiError } from '@/shared/api'
import type {
  BillingCycle,
  CheckoutMethod,
  PaymentDto,
  PlanChangeProrationDto,
  PlanDto,
} from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { amountsFromNet } from '@/shared/lib/billing'
import { isMobileMoneyNumber } from '@/shared/lib/phone'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { SegmentedControl } from '@/shared/ui/form/SegmentedControl'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'

interface PlanCheckoutProps {
  /** The plan chosen; null closes the dialog. */
  plan: PlanDto | null
  billingCycle: BillingCycle
  seats: number
  onClose: () => void
}

/**
 * Checkout of a plan (POST /subscription/checkout). The days left of the plan in force buy days of
 * the new one, which applies at once with nothing to pay (ROADMAP decision 7, as SUBS prorates; B99
 * and B73 of ROADMAP step 50: a new period at full price, the days paid lost). Otherwise the methods
 * the settings offer (GET /payments/options, ROADMAP step 81): the balance, the card, mobile money
 * or a bank transfer. The balance pays at once (step 84), or says what it lacks and opens the
 * top-up form over the checkout. The card goes to Stripe's page through the Payment Hub (step 88),
 * within its limits, and back to this page, where `CardPaymentReturn` says how it went. A transfer is followed until confirmed, the dialog closed or
 * not: mobile money to CMarkets' number, a bank transfer to CMarkets' account within days, both
 * with the payment's reference, which the payer is shown; the plan starts once the transfer is
 * confirmed, a bank transfer's by the payments team. The screens of the new modules then open.
 */
export function PlanCheckout({ plan, billingCycle, seats, onClose }: PlanCheckoutProps) {
  const { t } = useTranslation()
  const planName = usePlanName()
  const queryClient = useQueryClient()
  const [started, setStarted] = useState<PaymentDto | null>(null)
  const payment = useSubscriptionPayment(started).data ?? started
  const confirmed = payment?.status === 'confirmed'

  useEffect(() => {
    if (!confirmed) return
    void queryClient.invalidateQueries({ queryKey: sessionKeys.me })
    toast.success(t('subscription.checkout.confirmed'))
  }, [confirmed, queryClient, t])

  const close = () => {
    // A payment still pending goes on being followed; anything else starts again next time.
    if (payment?.status !== 'pending') setStarted(null)
    onClose()
  }

  return (
    <Dialog
      open={plan !== null}
      onClose={close}
      title={plan ? t('subscription.checkout.title', { plan: planName(plan) }) : ''}
      width={460}
    >
      {plan &&
        (payment && payment.status !== 'failed' ? (
          <PaymentStatus payment={payment} onClose={close} />
        ) : (
          <CheckoutForm
            plan={plan}
            billingCycle={billingCycle}
            seats={seats}
            failed={payment}
            onClose={close}
            onPayment={setStarted}
            onChanged={() => {
              void queryClient.invalidateQueries({ queryKey: sessionKeys.me })
              close()
            }}
          />
        ))}
    </Dialog>
  )
}

interface CheckoutFormProps {
  plan: PlanDto
  billingCycle: BillingCycle
  seats: number
  /** The last payment, declined. */
  failed: PaymentDto | null
  onClose: () => void
  onPayment: (payment: PaymentDto) => void
  /** The days left paid for the new plan: it applies at once. */
  onChanged: () => void
}

function CheckoutForm({
  plan,
  billingCycle,
  seats,
  failed,
  onClose,
  onPayment,
  onChanged,
}: CheckoutFormProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const queryClient = useQueryClient()
  const checkout = useCheckout()
  const planName = usePlanName()
  const current = useSubscription().data
  const proration = useCheckoutProration(plan.id, billingCycle)
  // The plan in force pays for the new one: no method, nothing charged.
  const prorated = proration.data?.chargeNow === 0 && Boolean(current) ? proration.data : null
  const options = usePaymentOptions()
  // A payment cancelled by the move to the Payment Hub: the balance alone from now on (step 86).
  useOptionsAfterMove(failed)
  const methods = options.data ? offeredMethods(options.data, CHECKOUT_METHODS) : []
  const byTransfer = options.data?.mobileMoney === 'transfer'
  // Days to send a bank transfer before its payment expires (ROADMAP step 83).
  const bankDays = Math.round((options.data?.bankTransferWindowHours ?? 168) / 24)
  const [chosen, setChosen] = useState<CheckoutMethod | null>(null)
  // The first method offered until the payer picks one.
  const method: CheckoutMethod | null =
    chosen && methods.includes(chosen) ? chosen : (methods[0] ?? null)
  const [phone, setPhone] = useState('')
  const [submitted, setSubmitted] = useState(false)
  // Leaving for Stripe's page: the button stays busy until the page changes.
  const [redirecting, setRedirecting] = useState(false)

  const unitPrice = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
  const amounts = amountsFromNet(unitPrice, seats, plan.taxRatePct)
  const xaf = (value: number) => t('subscription.xaf', { amount: format.number(value, 0) })
  // From the balance, the payment waits for it to cover the total (ROADMAP step 84).
  const missing = useBalanceShortfall(amounts.total)
  const balanceShort = method === 'balance' && missing !== 0
  // The card within the limits the Payment Hub takes (ROADMAP step 88).
  const cardLimits = method === 'card' ? cardLimitsMissed(options.data, amounts.total) : null
  const phoneError =
    (submitted &&
      method === 'mobileMoney' &&
      !isMobileMoneyNumber(phone) &&
      t('purchase.phoneInvalid')) ||
    (isApiError(checkout.error, 400) && checkout.error.problem.errors?.phone?.[0]) ||
    null
  const failure = checkout.error && !isApiError(checkout.error, 400) ? checkout.error.message : null

  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (!prorated && method === null) return
        if (!prorated && method === 'mobileMoney' && !isMobileMoneyNumber(phone)) return
        if (!prorated && (balanceShort || cardLimits)) return
        const byCard = !prorated && method === 'card'
        checkout.mutate(
          {
            planId: plan.id,
            billingCycle,
            // Prorated, nothing is charged: the API keeps the plan's own method for the renewal.
            method: method ?? 'mobileMoney',
            phone: !prorated && method === 'mobileMoney' ? phone.trim() : null,
            // Stripe's page sends the payer back here (ROADMAP step 88).
            ...(byCard ? { returnPath: window.location.pathname } : {}),
          },
          {
            onSuccess: (result) => {
              const page = result.payment?.checkoutUrl
              if (page) {
                setRedirecting(true)
                window.location.assign(page)
                return
              }
              if (result.payment?.method === 'balance')
                void queryClient.invalidateQueries({ queryKey: walletKeys.all })
              if (result.payment) onPayment(result.payment)
              else {
                const changed = result.subscription
                toast.success(
                  t('subscription.checkout.proration.changed', {
                    plan: planName(plan),
                    date: changed ? format.isoDate(changed.periodEnd) : '',
                  }),
                )
                onChanged()
              }
            },
          },
        )
      }}
    >
      <DialogBody>
        {proration.isPending ? (
          <p role="status" className="font-sans text-data text-secondary">
            {t('subscription.checkout.proration.loading')}
          </p>
        ) : prorated ? (
          <Proration
            preview={prorated}
            current={current ? planName({ id: current.planId, name: current.planName }) : ''}
          />
        ) : (
          <FullPeriod plan={plan} billingCycle={billingCycle} seats={seats} />
        )}
        {!prorated && !proration.isPending && !options.isPending && method === null && (
          <p role="alert" className="font-sans text-label text-down">
            {t('mobileMoney.noMethod')}
          </p>
        )}
        {!prorated && !proration.isPending && method !== null && (
          <>
            <Field label={t('purchase.payment')} group>
              <SegmentedControl
                value={method}
                options={methods.map((value) => ({
                  value,
                  label: t(`subscription.methods.${value}`),
                }))}
                onChange={(value) => {
                  checkout.reset()
                  setChosen(value)
                }}
              />
            </Field>
            {method === 'mobileMoney' && (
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
            )}
            {method === 'balance' ? (
              <BalancePayment
                amount={amounts.total}
                hint={t('subscription.checkout.hints.balance')}
              />
            ) : method === 'card' ? (
              cardLimits ? (
                <p role="alert" className="font-sans text-label text-down">
                  {t('cardPayment.limits', {
                    min: xaf(cardLimits.minAmount),
                    max: xaf(cardLimits.maxAmount),
                  })}
                </p>
              ) : (
                <p className="font-sans text-data text-secondary">{t('cardPayment.hintPlan')}</p>
              )
            ) : (
              <p className="font-sans text-data text-secondary">
                {method === 'mobileMoney' && byTransfer
                  ? t('mobileMoney.checkoutHint')
                  : t(`subscription.checkout.hints.${method}`, { days: bankDays })}
              </p>
            )}
          </>
        )}
        {failed?.status === 'failed' && (
          <p role="alert" className="flex items-start gap-1.5 font-sans text-label text-down">
            <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            {(() => {
              const ended = paymentEndKey(failed)
              return ended ? t(ended) : (failed.failureReason ?? t('purchase.failed'))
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
          busy={checkout.isPending || redirecting}
          disabled={
            proration.isPending ||
            (!prorated && (method === null || balanceShort || cardLimits !== null))
          }
        >
          {prorated
            ? t('subscription.checkout.proration.change')
            : method === 'balance'
              ? t('subscription.checkout.payFromBalance', { amount: xaf(amounts.total) })
              : method === 'card'
                ? t('cardPayment.payByCard', { amount: xaf(amounts.total) })
                : method === 'transfer' || (method === 'mobileMoney' && byTransfer)
                  ? t('mobileMoney.continue', { amount: xaf(amounts.total) })
                  : t('subscription.checkout.pay', { amount: xaf(amounts.total) })}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** A full period of the plan from today, charged at once: no plan in force carries over. */
function FullPeriod({
  plan,
  billingCycle,
  seats,
}: Pick<CheckoutFormProps, 'plan' | 'billingCycle' | 'seats'>) {
  const { t } = useTranslation()
  const format = useFormat()
  const unitPrice = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
  const amounts = amountsFromNet(unitPrice, seats, plan.taxRatePct)
  const xaf = (value: number) => t('subscription.xaf', { amount: format.number(value, 0) })
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 font-sans text-data">
      <dt className="text-secondary">
        {t('subscription.checkout.perUser', {
          count: seats,
          price: xaf(unitPrice),
          cycle: t(`subscription.cycles.${billingCycle}`),
        })}
      </dt>
      <dd className="text-right font-mono">{xaf(amounts.amount)}</dd>
      <dt className="text-secondary">
        {t('subscription.checkout.vat', { rate: format.number(plan.taxRatePct, 2) })}
      </dt>
      <dd className="text-right font-mono">{xaf(amounts.taxAmount)}</dd>
      <dt className="font-semibold">{t('subscription.checkout.total')}</dt>
      <dd className="text-right font-mono font-semibold text-accent-amber">{xaf(amounts.total)}</dd>
    </dl>
  )
}

/** The days left of the plan in force and the days of the new plan they buy: nothing to pay. */
function Proration({ preview, current }: { preview: PlanChangeProrationDto; current: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const plan = usePlanName()({ id: preview.planId, name: preview.planName })
  const date = format.isoDate(preview.expiresOn)
  return (
    <div className="flex flex-col gap-1 font-sans text-data">
      {preview.daysLeft > 0 && (
        <p className="text-secondary">
          {t('subscription.checkout.proration.daysLeft', {
            days: preview.daysLeft,
            plan: current,
            currency: preview.currency,
            value: format.number(preview.valueLeft, 0),
          })}
        </p>
      )}
      <p className="text-primary">
        {preview.free
          ? t('subscription.checkout.proration.free', { plan, date })
          : t('subscription.checkout.proration.buys', {
              days: preview.newDays,
              plan,
              date,
            })}
      </p>
    </div>
  )
}

function PaymentStatus({ payment, onClose }: { payment: PaymentDto; onClose: () => void }) {
  const { t } = useTranslation()
  const format = useFormat()
  const cancel = useCancelPayment()
  const confirmed = payment.status === 'confirmed'
  // Paid by a transfer to CMarkets' number (ROADMAP step 81) or account (step 83): where and how.
  if (payment.transfer && payment.status === 'pending') {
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
          <Button onClick={() => cancel.mutate(payment.id)} busy={cancel.isPending}>
            {t('mobileMoney.cancel')}
          </Button>
          <Button variant="primary" onClick={onClose}>
            {t('subscription.checkout.closeAndWait')}
          </Button>
        </DialogFooter>
      </>
    )
  }
  const Icon = confirmed ? CircleCheck : LoaderCircle
  const amount = t('subscription.xaf', { amount: format.number(payment.amount, 0) })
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
            ? t('subscription.checkout.confirmed')
            : payment.method === 'mobileMoney'
              ? t('subscription.checkout.approveOnPhone', { amount })
              : t('subscription.checkout.confirmingCard', { amount })}
        </p>
      </DialogBody>
      <DialogFooter>
        <Button onClick={onClose}>
          {confirmed ? t('common.close') : t('subscription.checkout.closeAndWait')}
        </Button>
      </DialogFooter>
    </>
  )
}
