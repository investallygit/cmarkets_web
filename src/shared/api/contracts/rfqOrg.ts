import type { IsoDate, IsoDateTime } from './common'
import type { RfqCompletionDto } from './rfqCompletion'
import type {
  RfqAgreementStatus,
  RfqCriteriaDto,
  RfqMode,
  RfqPartyDto,
  RfqSecurityRefDto,
  RfqSide,
} from './rfqTrading'

// RFQ ORG, the organisation's requests (seventh version, screen 22c; ROADMAP decision 69, step 72):
// CMarket.Api's Features/Rfq/Organization/RfqOrgDtos.cs.

/**
 * A request's status as RFQ ORG lists it, from the request, its agreements and their SVTs: "Draft,
 * Published with time left, In selection, Awaiting SVT, Concluded, Partial, Expired, Cancelled,
 * SVT refused".
 */
export type RfqOrgStatus =
  | 'draft'
  | 'published'
  | 'inSelection'
  | 'awaitingSvt'
  | 'concluded'
  | 'partial'
  | 'expired'
  | 'cancelled'
  | 'svtRefused'

/** The filters of the list, its export and its indicators: a period of Douala days and the rest. */
export interface RfqOrgCriteria {
  from?: IsoDate
  to?: IsoDate
  /** "My RFQs only". */
  mine?: boolean
  trader?: string
  status?: RfqOrgStatus
  type?: RfqMode
  side?: RfqSide
}

/** A trader of the organisation. */
export interface RfqOrgTraderRefDto {
  id: string
  name: string
}

/**
 * A row of RFQ ORG: a request of the organisation, or one of the reader's drafts (no number, no
 * answers). `mine` marks the reader's own (the amber bar), the only ones it acts on; `filled` the
 * face of its agreements concluded or awaiting their SVTs, `averageYield` their yield.
 */
export interface RfqOrgRowDto {
  id: string
  number: string | null
  createdAt: IsoDateTime
  trader: RfqOrgTraderRefDto
  mine: boolean
  mode: RfqMode
  side: RfqSide | null
  security: RfqSecurityRefDto | null
  criteria: RfqCriteriaDto | null
  faceAmount: number | null
  anonymous: boolean
  responses: number | null
  filled: number | null
  averageYield: number | null
  status: RfqOrgStatus
  closesAt: IsoDateTime | null
  /** A request's last moment of confirmation; a draft's deletion. */
  expiresAt: IsoDateTime | null
}

export interface RfqOrgPageDto {
  items: RfqOrgRowDto[]
  total: number
  page: number
  pageSize: number
}

/** GET /rfq/org/summary: the six indicators of the period. */
export interface RfqOrgSummaryDto {
  requests: number
  open: number
  awaitingSvt: number
  concluded: number
  drafts: number
  nominalConcluded: number
}

/** A trader's line of the table by trader. */
export interface RfqOrgTraderDto {
  trader: RfqOrgTraderRefDto
  requests: number
  concluded: number
  nominalConcluded: number
  completion: RfqCompletionDto
}

/** GET /rfq/org/by-trader: each trader, most requests first, and the total. */
export interface RfqOrgByTraderDto {
  traders: RfqOrgTraderDto[]
  requests: number
  concluded: number
  nominalConcluded: number
  completion: RfqCompletionDto
}

/** What a line of a request's tracking says. */
export type RfqTimelineKind =
  | 'entryStarted'
  | 'published'
  | 'responses'
  | 'selectionConfirmed'
  | 'cancelled'
  | 'expired'
  | 'sentToSvts'
  | 'svtApproved'
  | 'svtRejected'
  | 'svtExpired'
  | 'svtPending'
  | 'ticketSent'
  | 'agreementCancelled'

/** A line of the tracking: its time (none for the SVTs still pending) and what it carries. */
export interface RfqTimelineEventDto {
  kind: RfqTimelineKind
  at: IsoDateTime | null
  until: IsoDateTime | null
  count: number | null
  amount: number | null
  /** An SVT's name, the SVTs pending, or an agreement's number. */
  name: string | null
  /** Published from the confirmation window. */
  confirmed: boolean | null
  /** A rejection's reason (RfqRejectionReason's name). */
  detail: string | null
}

/** An agreement of the request: its counterparty, security, face, yield and SVTs' approvals. */
export interface RfqTimelineAgreementDto {
  id: string
  number: string
  counterparty: RfqPartyDto
  security: RfqSecurityRefDto
  faceAmount: number
  ratePct: number
  status: RfqAgreementStatus
  approved: number
  approvals: number
  hasTicket: boolean
}

/** GET /rfq/{id}/timeline. */
export interface RfqTimelineDto {
  id: string
  events: RfqTimelineEventDto[]
  agreements: RfqTimelineAgreementDto[]
}
