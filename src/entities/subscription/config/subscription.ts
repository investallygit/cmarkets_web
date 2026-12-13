import type { BillingCycle, CheckoutMethod } from '@/shared/api/contracts'

export const BILLING_CYCLES: readonly BillingCycle[] = ['monthly', 'yearly']

/**
 * The balance, paid at once (ROADMAP step 84); the card on Stripe's page through the Payment Hub
 * where the settings offer it (step 88); mobile money and a bank transfer, each a payment with its
 * reference that a transfer pays (ROADMAP steps 81 to 83).
 */
export const CHECKOUT_METHODS: readonly CheckoutMethod[] = [
  'balance',
  'card',
  'mobileMoney',
  'transfer',
]
