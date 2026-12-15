import type { IsoDate, IsoDateTime } from './common'
import type { LicensedSvtDto, SvtKind } from './rfq'
import type { RfqAgreementOrigin } from './rfqAgreements'
import type {
  RfqAccount,
  RfqAgreementStatus,
  RfqClientCategory,
  RfqQuoteDto,
  RfqSecurityRefDto,
  RfqSide,
  RfqTradingClosed,
} from './rfqTrading'

// RFQ QTE (spec, screen 45, eighth version; ROADMAP step 94): the SVTs' firm and indicative quotes.

/** Where a quote stands: live until its validity, withdrawn, expired, or filled when both sizes are used. */
export type SvtQuoteStatus = 'live' | 'withdrawn' | 'expired' | 'filled'

/** The SVT that posted a quote: a bank or a brokerage firm (ROADMAP decision 104). */
export interface SvtQuoteSvtDto {
  id: string
  name: string
  kind: SvtKind
}

/**
 * A quote as the tab lists it: a BTA's bid and offer as rates, an OTA's as clean prices; what is
 * left of each side's size (null on an indicative quote); the spread, bp for a BTA, price cents for
 * an OTA; whether the reader's organisation posted it and whether the reader may deal on it.
 */
export interface SvtQuoteDto {
  id: string
  number: string
  security: RfqSecurityRefDto
  svt: SvtQuoteSvtDto
  firm: boolean
  bid: number
  bidSize: number | null
  ask: number
  askSize: number | null
  spread: number
  postedAt: IsoDateTime
  updatedAt: IsoDateTime
  validUntil: IsoDateTime
  status: SvtQuoteStatus
  mine: boolean
  canDeal: boolean
}

/** GET /quotes's filters. */
export interface SvtQuoteQuery {
  type?: 'BTA' | 'OTA'
  country?: string
  svt?: string
  firm?: boolean
}

/** GET /quotes/summary: the tab's counters. */
export interface SvtQuoteSummaryDto {
  linesQuoted: number
  liveLines: number
  firm: number
  indicative: number
  svts: number
  brokers: number
  averageSpreadBp: number | null
  averageSpreadCents: number | null
  referenceSpreadBp: number
  referenceSpreadCents: number
  dealtToday: number
}

/** A quote on the depth, each side with the yield it makes at the value date. */
export interface SvtQuoteDepthRowDto {
  id: string
  svt: SvtQuoteSvtDto
  firm: boolean
  bid: number
  bidYieldPct: number | null
  bidSize: number | null
  ask: number
  askYieldPct: number | null
  askSize: number | null
}

/** An agreement on the line, without its parties. */
export interface SvtQuoteTradeDto {
  at: IsoDateTime
  faceAmount: number
  price: number
  ratePct: number
  origin: RfqAgreementOrigin
}

/** GET /quotes/depth?securityId=: the line's quotes, CMarket's fair value (decision 106), its last three agreements. */
export interface SvtQuoteDepthDto {
  security: RfqSecurityRefDto
  valueDate: IsoDate
  fairValue: RfqQuoteDto | null
  quotes: SvtQuoteDepthRowDto[]
  lastAgreements: SvtQuoteTradeDto[]
}

/** The SVT the reader quotes for, with the States that licensed it. */
export interface SvtQuoterDto {
  svtId: string
  name: string
  kind: SvtKind
  states: string[]
}

/** GET /quotes/desk: what the reader may do on the tab. */
export interface SvtQuoteDeskDto {
  quoter: SvtQuoterDto | null
  quotable: RfqSecurityRefDto[]
  canDeal: boolean
  closed: RfqTradingClosed | null
  svts: LicensedSvtDto[]
  valueDates: IsoDate[]
  defaultValueDate: IsoDate
  sessionEnd: IsoDateTime
}

/** POST /quotes, PUT /quotes/{id}: a quote's prices, sizes, kind and validity (the session's end by default). */
export interface SvtQuoteInput {
  bid: number
  bidSize: number | null
  ask: number
  askSize: number | null
  firm: boolean
  validUntil?: IsoDateTime | null
}

export interface SvtQuotePostInput extends SvtQuoteInput {
  securityId: string
}

/** POST /quotes/{id}/hit: the dealer's side, face amount, value date, end client and settlement SVT. */
export interface SvtQuoteHitInput {
  side: RfqSide
  faceAmount: number
  valueDate: IsoDate
  account: RfqAccount
  clientCategory: RfqClientCategory
  clientResidence: string
  settlementSvtId: string
}

/** POST /quotes/{id}/hit's answer: the agreement made, awaiting the dealer's SVT, and the quote it left. */
export interface SvtQuoteDealDto {
  agreementId: string
  number: string
  status: RfqAgreementStatus
  side: RfqSide
  faceAmount: number
  price: number
  ratePct: number
  accruedInterest: number
  settlementAmount: number
  settlementDate: IsoDate
  quote: SvtQuoteDto
}

/** POST /quotes/import: the quotes the file posted and amended. */
export interface SvtQuoteImportDto {
  posted: number
  amended: number
}
