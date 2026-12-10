import type { TranslationKey } from '@/shared/i18n'

/** What the balance lacks to pay `amount`; zero when it covers it (ROADMAP step 84). */
export function shortfall(balance: number, amount: number): number {
  return Math.max(0, amount - balance)
}

/** The hub's operators of CMarkets' numbers, by its names. */
const OPERATORS: Record<string, TranslationKey> = {
  orange_money_cm: 'wallet.operators.orange',
  mtn_momo_cm: 'wallet.operators.mtn',
  airtel_money: 'wallet.operators.airtel',
  moov_money: 'wallet.operators.moov',
}

/** The operator of a number in words; null for one the hub names otherwise (its label shows). */
export function operatorKey(operator: string): TranslationKey | null {
  return OPERATORS[operator] ?? null
}
