import type { RfqTradingClosed } from '@/shared/api/contracts'
import type { TranslationKey } from '@/shared/i18n'

const NOTES: Readonly<Record<RfqTradingClosed, TranslationKey>> = {
  off: 'rfqTrading.closed.off',
  noOrganization: 'rfqTrading.closed.noOrganization',
  noSvt: 'rfqTrading.closed.noSvt',
}

/**
 * What New request, the board, the answer form and My SVTs say when the user may not trade
 * (ROADMAP decisions 64 and 65): the RFQ is off, the account belongs to no organisation, or no SVT
 * confirmed its link ("Add an SVT to publish or answer", spec section 12). Null when it may trade.
 */
export function tradingClosedNote(
  reason: RfqTradingClosed | null | undefined,
): TranslationKey | null {
  return reason ? NOTES[reason] : null
}

/** Linking an SVT is for trading: refused while the RFQ is off or outside an organisation. */
export function mayAskForSvt(reason: RfqTradingClosed | null | undefined): boolean {
  return reason !== 'off' && reason !== 'noOrganization'
}
