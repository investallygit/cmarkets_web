import type { TFunction } from 'i18next'
import { planNameOfLabel } from '@/entities/subscription'
import type { WalletEntryDto } from '@/shared/api/contracts'
import { formatMobileMoneyNumber } from '@/shared/lib/phone'

/**
 * What a line of the ledger is, in words (ROADMAP step 84): how the money of a top-up came (mobile
 * money from a number, a card), or what a payment bought (a plan in the page's language, a note).
 */
export function describeEntry(t: TFunction, entry: WalletEntryDto): string {
  if (entry.kind === 'payment')
    return entry.purpose === 'subscription'
      ? t('wallet.ledger.plan', { plan: planNameOfLabel(t, entry.label ?? '') })
      : t('wallet.ledger.publication', { title: entry.label ?? '' })
  switch (entry.method) {
    case 'mobileMoney':
      return entry.senderNumber
        ? t('wallet.ledger.mobileMoneyFrom', {
            number: formatMobileMoneyNumber(entry.senderNumber),
          })
        : t('wallet.ledger.mobileMoney')
    case 'card':
      return entry.cardLast4
        ? t('wallet.ledger.cardEnding', { last4: entry.cardLast4 })
        : t('wallet.ledger.card')
    case 'bankTransfer':
      return t('wallet.ledger.bankTransfer')
    default:
      return t('wallet.ledger.manual')
  }
}
