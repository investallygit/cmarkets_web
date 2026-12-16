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

/**
 * GET /posttrade/summary: the reader's side awaiting its confirmation, then the CRCT's work, the
 * statements' breaks not resolved and the contract notes to send (ROADMAP step 96).
 */
export interface PostTradeSummaryDto {
  awaitingConfirmation: number
  overdue: number
  toIssue: number
  unmatched: number
  failed: number
  settledLast7Days: number
  openBreaks: number
  /** Breaks still to report past their deadline. */
  overdueBreaks: number
  /** The next deadline of the breaks to report. */
  nextBreakDeadline: IsoDate | null
  contractNotesToSend: number
}

/** A contract note's status (decision 108). */
export type ContractNoteStatus = 'toSend' | 'sent'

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
  /** The reader's party's note on a live third-party agreement; null otherwise. */
  contractNote: ContractNoteStatus | null
  /**
   * The reader's party's end client lives outside the CEMAC: the Back Office checks the exchange
   * control (spec section 17, Regulation 03/19 art. 32; step 99).
   */
  nonResident: boolean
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
  /** Write or send the party's contract note: its Back Office, on a live third-party agreement. */
  contractNote: boolean
}

/** The party's contract note; the end client's name and address for its Back Office alone. */
export interface ContractNoteDto {
  status: ContractNoteStatus
  clientName: string | null
  clientAddress: string | null
  preparedAt: IsoDateTime | null
  sentTo: string | null
  sentAt: IsoDateTime | null
  sentBy: string | null
}

/** POST /posttrade/agreements/{id}/contract-note: with an e-mail, the PDF is sent there. */
export interface ContractNoteInput {
  clientName: string
  clientAddress: string
  email: string | null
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
  contractNote: ContractNoteDto | null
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

/**
 * The reconciliation (spec, screen 46; ROADMAP step 96): the CRCT statements a Back Office imports
 * in CMarket's template (decision 107), matched by security and date, and their breaks, each to
 * report to the account keeper within 7 days of the statement's receipt.
 */
export type StatementDirection = 'received' | 'delivered'
export type BreakKind =
  'notInCmarket' | 'missingFromStatement' | 'quantityDiffers' | 'amountDiffers'
export type BreakStatus = 'open' | 'reported' | 'resolved'
/** GET /posttrade/breaks?status=: one status, or those not resolved. */
export type BreakFilter = BreakStatus | 'unresolved'

/** POST /posttrade/statements. */
export interface StatementImportDto {
  statementId: string
  lines: number
  matched: number
  breaks: number
  periodFrom: IsoDate
  periodTo: IsoDate
  deadline: IsoDate
}

export interface BreakStatementDto {
  id: string
  fileName: string
  accountKeeper: string | null
  receivedOn: IsoDate
}

/** The statement's movement, as written. */
export interface BreakLineDto {
  row: number
  date: IsoDate
  security: string
  direction: StatementDirection
  faceAmount: number
  amount: number | null
  reference: string | null
}

/** The agreement, from the reader's side. */
export interface BreakAgreementDto {
  id: string
  number: string
  security: string
  side: RfqSide
  faceAmount: number
  settlementAmount: number
  settlementDate: IsoDate
  crct: CrctStatus | null
}

export interface BreakDto {
  id: string
  kind: BreakKind
  status: BreakStatus
  deadline: IsoDate
  /** Still to report, past its deadline. */
  overdue: boolean
  statement: BreakStatementDto
  line: BreakLineDto | null
  agreement: BreakAgreementDto | null
  reportedAt: IsoDateTime | null
  reportedBy: string | null
  reportedTo: string | null
  resolvedAt: IsoDateTime | null
  resolvedBy: string | null
  resolution: string | null
}

/** GET /posttrade/breaks/{id}. */
export interface BreakDetailsDto {
  break: BreakDto
  /** The address the organisation last reported a break to. */
  suggestedEmail: string | null
  mayReport: boolean
  mayResolve: boolean
}

/** PUT /posttrade/breaks/{id}: reported by e-mail, or resolved with how. */
export type BreakUpdateInput =
  | { status: 'reported'; email: string; message: string | null }
  | { status: 'resolved'; resolution: string }
