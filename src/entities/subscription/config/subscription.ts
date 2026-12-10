import type { BillingCycle, CheckoutMethod } from '@/shared/api/contracts'

export const BILLING_CYCLES: readonly BillingCycle[] = ['monthly', 'yearly']

/**
 * The balance, paid at once (ROADMAP step 84); mobile money and a bank transfer, each a payment
 * with its reference that a transfer pays (ROADMAP steps 81 to 83); a card only where the settings
 * offer it again (GET /payments/options).
 */
export const CHECKOUT_METHODS: readonly CheckoutMethod[] = [
  'balance',
  'mobileMoney',
  'transfer',
  'card',
]
