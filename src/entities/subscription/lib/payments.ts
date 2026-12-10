import type { CheckoutMethod, PaymentDto, PaymentOptionsDto } from '@/shared/api/contracts'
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
