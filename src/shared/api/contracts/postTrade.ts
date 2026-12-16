import type { IsoDate, IsoDateTime } from './common'
import type { RfqAgreementOrigin } from './rfqAgreements'
import type {
  RfqAccount,
  RfqAgreementStatus,
  RfqEndClientDto,
  RfqSecurityRefDto,
  RfqSide,
} from './rfqTrading'

/**
 * RFQ PTM, the post-trade (spec, screen 46, eighth version; ROADMAP step 95): an organisation's
 * concluded agreements from its back office's confirmation to their settlement at the CRCT, which
 * CMarket follows without being connected to it (decision 107).
 */
export type PostTradeParty = 'buyer' | 'seller'
export type BackOfficeDecision = 'confirmed' | 'rejected'
export type BackOfficeStatus = 'pending' | 'confirmed' | 'rejected'
/** The CRCT's statuses a Back Office keys in or imports. */
export type CrctStatus = 'issued' | 'matched' | 'unmatched' | 'settled' | 'rejected' | 'fail'
/** Where an agreement stands, as the list filters it. */
export type PostTradeStage =
  | 'awaitingConfirmation'
  | 'backOfficeRejected'
  | 'toIssue'
  | 'issued'
  | 'matched'
  | 'unmatched'
  | 'settled'
  | 'crctRejected'
  | 'fail'
  | 'cancelled'

/** GET /posttrade/summary: the reader's side awaiting its confirmation, then the CRCT's work. */
export interface PostTradeSummaryDto {
  awaitingConfirmation: number
  overdue: number
  toIssue: number
  unmatched: number
  failed: number
  settledLast7Days: number
}

/** A row of the list, from the reader's side. */
export interface PostTradeRowDto {
  id: string
  number: string
  origin: RfqAgreementOrigin
  status: RfqAgreementStatus
  security: RfqSecurityRefDto
  side: RfqSide
  counterparty: string
  faceAmount: number
  price: number
  ratePct: number
  settlementAmount: number
  settlementDate: IsoDate
  account: RfqAccount | null
  /** The front confirmation: the traders dealt, the SVTs approved. */
  concludedAt: IsoDateTime
  /** The back offices' deadline: the window from the conclusion, the cut-off at the latest. */
  deadline: IsoDateTime
  overdue: boolean
  ownConfirmation: BackOfficeStatus
  otherConfirmation: BackOfficeStatus
  instructionVersion: number | null
  crct: CrctStatus | null
  stage: PostTradeStage
}

export interface PostTradeDecisionDto {
  user: string
  decision: BackOfficeDecision
  at: IsoDateTime
  reason: string | null
}

/** A party's two confirmations (Market Convention, art. 10): its front's, its back office's. */
export interface PostTradePartyDto {
  party: PostTradeParty
  organization: string
  trader: string
  frontConfirmedAt: IsoDateTime
  backOffice: BackOfficeStatus
  signatures: number
  required: number
  backOfficeAt: IsoDateTime | null
  reason: string | null
  decisions: PostTradeDecisionDto[]
}

export interface CrctPartyDto {
  organization: string
  trader: string
  crctMember: string
  /** The reader's own side only; the other party's is null. */
  endClient: RfqEndClientDto | null
  signatories: string[]
}

/** The CRCT matching instruction's fields (CRCT General Rules, art. 17-2). Per 100; XAF. */
export interface CrctInstructionDto {
  agreement: string
  transactionType: string
  security: string
  isin: string | null
  ciu: string | null
  instrument: string
  maturityDate: IsoDate
  nominalValue: number
  numberOfSecurities: number
  faceAmount: number
  cleanPrice: number
  accruedInterest: number
  dirtyPrice: number
  ratePct: number
  amount: number
  tradeDate: IsoDate
  settlementDate: IsoDate
  buyer: CrctPartyDto
  seller: CrctPartyDto
}

export interface PostTradeInstructionDto {
  version: number
  sha256: string
  issuedAt: IsoDateTime
  issuedBy: string
}

export interface PostTradeSettlementDto {
  status: CrctStatus | null
  at: IsoDateTime | null
  by: string | null
  note: string | null
  failedParty: PostTradeParty | null
  failedAt: IsoDateTime | null
}

export interface PostTradeActionsDto {
  confirm: boolean
  reject: boolean
  reissue: boolean
  /** The statuses the reader may key in now, in the CRCT's order. */
  statuses: CrctStatus[]
}

/** GET /posttrade/agreements/{id}. */
export interface PostTradeDetailsDto {
  agreement: PostTradeRowDto
  party: PostTradeParty
  buyer: PostTradePartyDto
  seller: PostTradePartyDto
  fields: CrctInstructionDto
  instruction: PostTradeInstructionDto | null
  settlement: PostTradeSettlementDto | null
  actions: PostTradeActionsDto
}

/** GET /posttrade/agreements: a stage, the conclusion's days (the last 90 by default). */
export interface PostTradeQuery {
  status?: PostTradeStage
  from?: IsoDate
  to?: IsoDate
}

/** PUT /posttrade/agreements/{id}/settlement. */
export interface PostTradeSettlementInput {
  status: CrctStatus
  failedParty: PostTradeParty | null
  note: string | null
}

export interface PostTradeImportDto {
  updated: number
  unchanged: number
}
