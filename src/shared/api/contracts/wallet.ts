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
  /** The card top-ups offered (Stripe, through the hub) and their limits; null: no card (ROADMAP step 85). */
  card: CardOfferDto | null
}

/** What a card top-up may be, in the balance's currency (ROADMAP step 85). */
export interface CardOfferDto {
  minAmount: number
  maxAmount: number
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

/**
 * POST /wallet/card-top-ups (ROADMAP step 85): Stripe's page to send the client to, which brings
 * them back with `?topUp=`; on the demo site no page, the card's payment simulated and credited at
 * `creditsAt`.
 */
export interface CardTopUpDto {
  topUpId: string
  checkoutUrl: string | null
  simulated: boolean
  creditsAt: IsoDateTime | null
}

/** A card top-up: waiting for the payment, paid (the credit on its way), credited, failed, expired. */
export type CardTopUpState = 'pending' | 'paid' | 'credited' | 'failed' | 'expired'

/** Why a card top-up ended without money. */
export type CardFailureReason = 'expired' | 'declined' | 'canceled' | 'other'

/** GET /wallet/card-top-ups/{topUpId}: where the card top-up stands as the client comes back. */
export interface CardTopUpStatusDto {
  topUpId: string
  status: CardTopUpState
  /** Unknown while the demo's simulated payment waits. */
  amount: number | null
  currency: CurrencyCode
  failureReason: CardFailureReason | null
}
