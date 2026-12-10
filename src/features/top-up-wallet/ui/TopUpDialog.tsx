import { CircleCheck, Copy, FlaskConical } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  operatorKey,
  useSimulateTopUp,
  useWallet,
  type TopUpDialogRequest,
} from '@/entities/wallet'
import { isApiError } from '@/shared/api'
import type { WalletDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { parseNumber } from '@/shared/lib/parse'
import { formatMobileMoneyNumber } from '@/shared/lib/phone'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { SegmentedControl } from '@/shared/ui/form/SegmentedControl'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'
import { CardTopUpForm } from './CardTopUpForm'

/** The demo's transfers, as the API takes them (POST /wallet/simulated-top-ups). */
const SIMULATED_MIN = 100
const SIMULATED_MAX = 5_000_000

interface TopUpDialogProps {
  request: TopUpDialogRequest | null
  onClose: () => void
}

/**
 * Topping up the balance (ROADMAP step 84): a mobile money transfer to one of CMarkets' numbers,
 * the client's reference written in its message, which the Payment Hub reads from the operator's
 * SMS and credits; or a card on Stripe's page (ROADMAP step 85). The balance updates by itself once
 * it is credited (WalletChanged). Where the API plays the hub, as on the demo site, no money is
 * sent: the client simulates the transfer or the card's payment, credited after a few seconds.
 */
export function TopUpDialog({ request, onClose }: TopUpDialogProps) {
  const { t } = useTranslation()
  const wallet = useWallet()
  return (
    <Dialog open={request !== null} onClose={onClose} title={t('wallet.topUpTitle')} width={480}>
      <DialogBody>
        {wallet.data ? (
          <TopUpSteps wallet={wallet.data} missing={request?.missing ?? null} />
        ) : wallet.isPending ? (
          <p role="status" className="font-sans text-data text-secondary">
            {t('wallet.loading')}
          </p>
        ) : (
          <p role="alert" className="font-sans text-label text-down">
            {wallet.error?.message ?? t('wallet.unavailable')}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" onClick={onClose}>
          {t('common.close')}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

function TopUpSteps({ wallet, missing }: { wallet: WalletDto; missing: number | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [method, setMethod] = useState<'mobileMoney' | 'card'>('mobileMoney')
  const xaf = (value: number) => t('wallet.xaf', { amount: format.number(value, 0) })
  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 font-sans text-data">
        <dt className="text-secondary">{t('wallet.current')}</dt>
        <dd className="text-right font-mono font-semibold">{xaf(wallet.balance)}</dd>
        {missing !== null && missing > 0 && (
          <>
            <dt className="text-secondary">{t('wallet.lacking')}</dt>
            <dd className="text-right font-mono text-down">{xaf(missing)}</dd>
          </>
        )}
      </dl>
      {wallet.card && (
        <SegmentedControl
          aria-label={t('wallet.methodLabel')}
          value={method}
          onChange={setMethod}
          options={[
            { value: 'mobileMoney', label: t('wallet.methods.mobileMoney') },
            { value: 'card', label: t('wallet.methods.card') },
          ]}
        />
      )}
      {method === 'card' && wallet.card ? (
        <CardTopUpForm offer={wallet.card} simulated={wallet.simulated} initial={missing} />
      ) : (
        <MobileMoneySteps wallet={wallet} missing={missing} />
      )}
    </div>
  )
}

/**
 * A top-up by mobile money: a transfer to one of CMarkets' numbers with the client's reference in
 * its message; on the demo site, a transfer simulated.
 */
function MobileMoneySteps({ wallet, missing }: { wallet: WalletDto; missing: number | null }) {
  const { t } = useTranslation()
  const copy = (value: string, label: string) =>
    void navigator.clipboard.writeText(value).then(
      () => toast.success(t('wallet.copied', { value: label })),
      () => undefined,
    )
  return (
    <>
      {wallet.simulated && <SimulatedTransfer initial={missing} />}
      <section aria-labelledby="top-up-numbers" className="flex flex-col gap-1.5">
        <h3 id="top-up-numbers" className="font-sans text-label font-semibold">
          {t('wallet.step1')}
        </h3>
        {wallet.numbersUnavailable ? (
          <p role="alert" className="font-sans text-data text-down">
            {t('wallet.numbersUnavailable')}
          </p>
        ) : wallet.numbers.length === 0 ? (
          <p className="font-sans text-data text-secondary">{t('wallet.noNumbers')}</p>
        ) : (
          <ul aria-label={t('wallet.numbers')} className="flex flex-col gap-1">
            {wallet.numbers.map((number) => {
              const operator = operatorKey(number.operator)
              const shown = formatMobileMoneyNumber(number.number)
              return (
                <li
                  key={number.number}
                  className="flex flex-wrap items-center justify-between gap-x-3 border px-2 py-1.5"
                >
                  <span className="font-sans text-data text-secondary">
                    {operator ? t(operator) : (number.label ?? number.operator)}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="font-mono text-figure font-semibold">{shown}</span>
                    <button
                      type="button"
                      onClick={() => copy(number.number, shown)}
                      aria-label={t('wallet.copyNumber', { number: shown })}
                      className="inline-flex size-6 items-center justify-center text-secondary outline-none hover:text-primary focus-visible:ring-1 focus-visible:ring-accent-amber"
                    >
                      <Copy aria-hidden className="size-4" />
                    </button>
                  </span>
                  <span className="w-full font-sans text-data text-secondary">
                    {number.holderName}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
      <section aria-labelledby="top-up-reference" className="flex flex-col gap-1.5">
        <h3 id="top-up-reference" className="font-sans text-label font-semibold">
          {t('wallet.step2')}
        </h3>
        <p className="flex items-center gap-1">
          <span className="font-mono text-figure font-semibold tracking-wider">
            {wallet.reference}
          </span>
          <button
            type="button"
            onClick={() => copy(wallet.reference, wallet.reference)}
            aria-label={t('wallet.copyReference')}
            className="inline-flex size-6 items-center justify-center text-secondary outline-none hover:text-primary focus-visible:ring-1 focus-visible:ring-accent-amber"
          >
            <Copy aria-hidden className="size-4" />
          </button>
        </p>
        <p className="font-sans text-data text-secondary">{t('wallet.referenceHint')}</p>
      </section>
      <p className="font-sans text-data text-secondary">{t('wallet.creditHint')}</p>
    </>
  )
}

/** The demo's transfer: an amount, credited by the hub the API plays a few seconds later. */
function SimulatedTransfer({ initial }: { initial: number | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const simulate = useSimulateTopUp()
  const [text, setText] = useState(initial && initial > 0 ? format.number(initial, 0) : '')
  const [submitted, setSubmitted] = useState(false)
  const amount = parseNumber(text, locale)
  const valid =
    amount !== null &&
    Number.isInteger(amount) &&
    amount >= SIMULATED_MIN &&
    amount <= SIMULATED_MAX
  const error =
    (submitted &&
      !valid &&
      t('wallet.simulated.invalid', {
        min: format.number(SIMULATED_MIN, 0),
        max: format.number(SIMULATED_MAX, 0),
      })) ||
    (isApiError(simulate.error, 400) && simulate.error.problem.errors?.amount?.[0]) ||
    null
  return (
    <form
      className="flex flex-col gap-2 border border-accent-amber px-2 py-1.5"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (!valid || amount === null) return
        simulate.mutate(amount)
      }}
    >
      <p className="flex items-start gap-2 font-sans text-data text-accent-amber">
        <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0" />
        {t('wallet.simulated.notice')}
      </p>
      <div className="flex items-end gap-2">
        <Field label={t('wallet.simulated.amount')} error={error} className="min-w-0 flex-1">
          <TextInput value={text} onChange={setText} inputMode="numeric" mono />
        </Field>
        <Button type="submit" busy={simulate.isPending}>
          {t('wallet.simulated.send')}
        </Button>
      </div>
      {simulate.data && (
        <p role="status" className="flex items-start gap-1.5 font-sans text-data text-up">
          <CircleCheck aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          {t('wallet.simulated.sent', {
            amount: t('wallet.xaf', { amount: format.number(simulate.data.amount, 0) }),
            time: format.time(simulate.data.creditsAt),
          })}
        </p>
      )}
      {simulate.error && !isApiError(simulate.error, 400) && (
        <p role="alert" className="font-sans text-data text-down">
          {simulate.error.message}
        </p>
      )}
    </form>
  )
}
