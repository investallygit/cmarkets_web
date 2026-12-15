import type { RfqSide, SvtQuoteDto } from '@/shared/api/contracts'

/** A quote's spread as screen 45 writes it: "15 bp" for a BTA, "30 c" for an OTA (price cents). */
export function spreadUnit(instrument: string): 'bp' | 'c' {
  return instrument === 'BTA' ? 'bp' : 'c'
}

/** The side a dealer takes: a buyer takes the offer, a seller hits the bid. */
export function sideOf(
  quote: Pick<SvtQuoteDto, 'bid' | 'bidSize' | 'ask' | 'askSize'>,
  side: RfqSide,
) {
  return side === 'buy'
    ? { value: quote.ask, size: quote.askSize }
    : { value: quote.bid, size: quote.bidSize }
}

/** What a deal settles (section 14.1): the dirty price per 100 and the amount, both to the centime. */
export function settlementOf(cleanPrice: number, accruedInterest: number, faceAmount: number) {
  const dirty = cleanPrice + accruedInterest
  return { dirty, amount: Math.round((dirty / 100) * faceAmount * 100) / 100 }
}

/** The number of securities a face amount makes: a BTA's or an OTA's nominal is XAF 10,000. */
export const SECURITY_NOMINAL = 10_000

export function securitiesOf(faceAmount: number): number {
  return Math.floor(faceAmount / SECURITY_NOMINAL)
}
