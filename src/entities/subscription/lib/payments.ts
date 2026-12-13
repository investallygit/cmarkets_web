import type {
  CardOfferDto,
  CheckoutMethod,
  PaymentDto,
  PaymentOptionsDto,
} from '@/shared/api/contracts'
import type { TranslationKey } from '@/shared/i18n'

/**
 * The methods a checkout shows, in the order of the settings (ROADMAP step 81): mobile money paid
 * by transfer only once the Payment admin has given CMarket's number, since the payer needs it.
 */
export function offeredMethods<T extends CheckoutMethod>(
  options: PaymentOptionsDto,
  allowed: readonly T[],
): T[] {
  return allowed.filter(
    (method) =>
      options.methods.includes(method) &&
      (method !== 'mobileMoney' || options.mobileMoney === 'prompt' || options.numbers.length > 0),
  )
}

/** Why a payment by transfer failed, in words; null for any other failure (the provider's own). */
export function transferEndKey(payment: PaymentDto): TranslationKey | null {
  switch (payment.transfer?.ended) {
    case 'expired':
      return 'mobileMoney.ended.expired'
    case 'cancelled':
      return 'mobileMoney.ended.cancelled'
    case 'replaced':
      return 'mobileMoney.ended.replaced'
    case 'moved':
      return 'mobileMoney.ended.moved'
    default:
      return null
  }
}

/** Why a card's payment through the Payment Hub failed, in words (ROADMAP step 88); null otherwise. */
export function cardEndKey(payment: PaymentDto): TranslationKey | null {
  return payment.cardEnded ? `cardPayment.ended.${payment.cardEnded}` : null
}

/** Why a payment failed, in words: its transfer's end or its card's; null for a provider's own. */
export function paymentEndKey(payment: PaymentDto): TranslationKey | null {
  return transferEndKey(payment) ?? cardEndKey(payment)
}

/**
 * The card's limits when they leave out `amount` (ROADMAP step 88): the card tops up the whole
 * XAF above it, from the least to the most the Payment Hub takes; null when the card pays it, or
 * says nothing of its limits.
 */
export function cardLimitsMissed(
  options: PaymentOptionsDto | undefined,
  amount: number,
): CardOfferDto | null {
  const card = options?.card
  if (!card) return null
  const topUp = Math.ceil(amount)
  return topUp < card.minAmount || topUp > card.maxAmount ? card : null
}

/** A payment's id, as the page Stripe sends the payer back to names it: a GUID. */
export function isPaymentId(value: string | null): value is string {
  return (
    value !== null && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  )
}
