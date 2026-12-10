import type { CurrencyCode, IsoDateTime } from './common'

/** How the money of a top-up reached the Payment Hub (ROADMAP step 84). */
export type TopUpMethod = 'mobileMoney' | 'card' | 'bankTransfer' | 'manual'

/**
 * A number of CMarkets' the clients send money to, as the Payment Hub lists it (ROADMAP step 84).
 * `operator` is the hub's name, "orange_money_cm", "mtn_momo_cm"; `number` is in E.164.
 */
export interface WalletNumberDto {
  operator: string
  number: string
  /** The account's name, as the operator shows it to whoever sends money. */
  holderName: string
  label: string | null
}

/**
 * A number the hub finds the client by: a transfer naming their reference came from it
 * (`reference`), or the payments team linked it (`team`) (ROADMAP decision 91).
 */
export interface VerifiedNumberDto {
  number: string
  source: 'reference' | 'team'
  verifiedAt: IsoDateTime
}

/** What the hub told of money not credited yet: a transfer checked or rejected, a card failed. */
export interface WalletNoticeDto {
  id: string
  type: 'transferPendingReview' | 'transferRejected' | 'cardTopUpFailed'
  amount: number
  currency: CurrencyCode
  method: TopUpMethod | null
  /** The payments team's words for a rejection; a card's failure. */
  reason: string | null
  occurredAt: IsoDateTime
}

/**
 * GET /wallet (ROADMAP step 84): the client's balance, topped up through the Payment Hub, the
 * reference they write in a transfer's message, CMarkets' numbers to send money to, the numbers
 * verified as theirs, and what the hub told of transfers not credited yet.
 */
export interface WalletDto {
  balance: number
  currency: CurrencyCode
  reference: string
  numbers: WalletNumberDto[]
  verifiedNumbers: VerifiedNumberDto[]
  notices: WalletNoticeDto[]
  /** The hub is played by the API, as on the demo site: no money is sent, a transfer is simulated. */
  simulated: boolean
  /** The hub did not answer: CMarkets' numbers are missing for now. */
  numbersUnavailable: boolean
}

/** GET /wallet/entries: a line of the ledger, newest first; `amount` is positive either way. */
export interface WalletEntryDto {
  id: string
  kind: 'topUp' | 'payment'
  amount: number
  balanceAfter: number
  currency: CurrencyCode
  at: IsoDateTime
  method: TopUpMethod | null
  operator: string | null
  senderNumber: string | null
  cardLast4: string | null
  paymentId: string | null
  purpose: 'subscription' | 'publication' | null
  /** A payment's plan or publication, as the invoices name it. */
  label: string | null
}

/** POST /wallet/simulated-top-ups: the demo's transfer, credited by the played hub at `creditsAt`. */
export interface SimulatedTopUpDto {
  hubTransactionId: string
  amount: number
  creditsAt: IsoDateTime
}
