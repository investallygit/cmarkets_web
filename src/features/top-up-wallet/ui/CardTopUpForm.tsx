import { CircleCheck, CreditCard, FlaskConical } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { useOpenCardTopUp } from '@/entities/wallet'
import { isApiError } from '@/shared/api'
import type { CardOfferDto } from '@/shared/api/contracts'
import { useFormat, useLocale } from '@/shared/i18n'
import { parseNumber } from '@/shared/lib/parse'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { TextInput } from '@/shared/ui/form/TextInput'

interface CardTopUpFormProps {
  offer: CardOfferDto
  /** The API plays the hub, as on the demo site: no card is charged. */
  simulated: boolean
  /** What a payment lacks, offered as the amount. */
  initial: number | null
}

/**
 * A top-up by card (ROADMAP step 85): an amount within the card's limits, then Stripe's secure
 * page, where the client pays; Stripe brings them back to this screen, which says when the balance
 * is credited (CardTopUpReturn). On the demo site there is no page: the card's payment is
 * simulated and credited a few seconds later.
 */
export function CardTopUpForm({ offer, simulated, initial }: CardTopUpFormProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const locale = useLocale()
  const { pathname } = useLocation()
  const open = useOpenCardTopUp()
  const start =
    initial !== null && initial > 0
      ? Math.min(Math.max(Math.ceil(initial), offer.minAmount), offer.maxAmount)
      : null
  const [text, setText] = useState(start === null ? '' : format.number(start, 0))
  const [submitted, setSubmitted] = useState(false)
  const amount = parseNumber(text, locale)
  const valid =
    amount !== null &&
    Number.isInteger(amount) &&
    amount >= offer.minAmount &&
    amount <= offer.maxAmount
  const limits = { min: format.number(offer.minAmount, 0), max: format.number(offer.maxAmount, 0) }
  const error =
    (submitted && !valid && t('wallet.card.invalid', limits)) ||
    (isApiError(open.error, 400) && open.error.problem.errors?.amount?.[0]) ||
    null
  // Leaving for Stripe's page: the button stays busy until the browser goes.
  const leaving = open.isSuccess && open.data.checkoutUrl !== null
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (!valid || amount === null) return
        open.mutate(
          { amount, returnPath: pathname },
          {
            onSuccess: (topUp) => {
              if (topUp.checkoutUrl) window.location.assign(topUp.checkoutUrl)
            },
          },
        )
      }}
    >
      {simulated && (
        <p className="flex items-start gap-2 border border-accent-amber px-2 py-1.5 font-sans text-data text-accent-amber">
          <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t('wallet.card.simulatedNotice')}
        </p>
      )}
      <Field label={t('wallet.card.amount')} hint={t('wallet.card.limits', limits)} error={error}>
        <TextInput value={text} onChange={setText} inputMode="numeric" mono />
      </Field>
      <p className="font-sans text-data text-secondary">{t('wallet.card.how')}</p>
      <Button type="submit" variant="primary" busy={open.isPending || leaving} icon={CreditCard}>
        {simulated ? t('wallet.card.simulate') : t('wallet.card.pay')}
      </Button>
      {open.data?.simulated && open.data.creditsAt && amount !== null && (
        <p role="status" className="flex items-start gap-1.5 font-sans text-data text-up">
          <CircleCheck aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          {t('wallet.card.simulated', {
            amount: t('wallet.xaf', { amount: format.number(amount, 0) }),
            time: format.time(open.data.creditsAt),
          })}
        </p>
      )}
      {open.error && !isApiError(open.error, 400) && (
        <p role="alert" className="font-sans text-data text-down">
          {open.error.message}
        </p>
      )}
    </form>
  )
}
