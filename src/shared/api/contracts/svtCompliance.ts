/**
 * SVT REP, the SVT's compliance (spec section 10, screen 47, eighth version; ROADMAP step 97,
 * decisions 109 and 112), as CMarket.Api/Controllers/Svt/SvtComplianceController and the Admin's
 * /admin/svt-compliance answer. Amounts in XAF, shares in percent.
 */

/** The criteria of the assessment (specifications II-2-a and II-2-b; Instruction 002/CRCT/2023). */
export type SvtCriterion =
  'attendance' | 'awardShare' | 'resale' | 'secondaryShare' | 'spread' | 'incidents'

/** A criterion: its value (null: nothing to measure yet), its threshold, met, what is still needed. */
export interface SvtCriterionDto {
  criterion: SvtCriterion
  value: number | null
  threshold: number
  met: boolean
  /** Below its threshold: XAF (award, resale, share) or auctions (attendance) still needed by 31/12. */
  needed: number | null
}

export interface SvtActivityDto {
  auctions: number
  auctionsAttended: number
  amountAllotted: number
  amountAwarded: number
  sold: number
  volume: number
  marketVolume: number
  incidents: number
}

/** GET /svt/compliance?state=&year=: the SVT's assessment of a State, its year to today. */
export interface SvtComplianceDto {
  svt: string
  state: string
  states: string[]
  year: number
  years: number[]
  from: string
  to: string
  criteria: SvtCriterionDto[]
  /** The spread's unit: basis points for the bills, price cents when the SVT quotes bonds alone. */
  spreadUnit: 'bp' | 'cents'
  activity: SvtActivityDto
}

export type SvtReportKind = 'weekly' | 'quarterly'

/**
 * A report against its figures as they are: none approved, one approval, two (to send), sent as it
 * is, sent again as a correction, or changed since it was sent.
 */
export type SvtReportStatus = 'draft' | 'approving' | 'approved' | 'sent' | 'resent' | 'changed'

export interface SvtReportStateDto {
  status: SvtReportStatus
  approvals: number
  approvalsNeeded: number
  approvedBy: { name: string; at: string }[]
  mayApprove: boolean
  maySend: boolean
  /** The Monday after the week at 12:00, or the tenth day after the quarter. */
  dueAt: string
  sentAt: string | null
  sends: number
  /** The State's Treasury and the central bank; empty while the Admin has set none. */
  recipients: string[]
  fingerprint: string
}

export interface SvtWeeklyLineDto {
  securityId: string
  code: string
  ciu: string | null
  isin: string | null
  instrument: 'BTA' | 'OTA'
  trades: number
  bought: number
  sold: number
  /** A bill's rate in percent, a bond's clean price per 100 (byRate). */
  average: number | null
  low: number | null
  high: number | null
  byRate: boolean
}

/** GET /svt/reports/weekly/{week}?state=: "2026-W49", or "current" for the last week over. */
export interface SvtWeeklyReportDto {
  week: string
  state: string
  from: string
  to: string
  lines: SvtWeeklyLineDto[]
  trades: number
  bought: number
  sold: number
  /** The sources: CMarket's agreements (RFQ and firm quotes), the trades declared (SVT_TRADES). */
  agreements: number
  declared: number
  report: SvtReportStateDto
  previous: string
  next: string | null
}

export interface SvtShareDto {
  /** A band ("upTo1Year"), a client category ("pensionFund") or a zone ("state"); "notStated". */
  key: string
  amount: number
  pct: number
}

/** GET /svt/reports/quarterly/{quarter}?state=: "2026-Q4", or "current" for the quarter under way. */
export interface SvtQuarterlyReportDto {
  quarter: string
  state: string
  from: string
  to: string
  asOf: string
  byMaturity: SvtShareDto[]
  byClientType: SvtShareDto[]
  byZone: SvtShareDto[]
  trades: number
  faceAmount: number
  report: SvtReportStateDto
  previous: string
  next: string | null
}

/** GET /svt/reports: the submission history, the newest first. */
export interface SvtReportHistoryDto {
  id: string
  kind: SvtReportKind
  state: string
  period: string
  at: string
  status: SvtReportStatus
  approvals: number
  sends: number
}

/**
 * A report an SVT sent, as CMarket's staff list it on RFQ REP (GET /admin/svt-reports; spec
 * section 17, ROADMAP decision 113): its download is logged in the audit log.
 */
export interface StaffSvtReportDto {
  id: string
  svt: { id: string; name: string }
  kind: SvtReportKind
  state: string
  period: string
  sentAt: string
  sends: number
}

/** GET /svt/primary-allocations: an auction of the State, its amounts, what the SVT keyed. */
export interface SvtAuctionDto {
  auctionId: string
  date: string
  instrument: 'BTA' | 'OTA'
  term: number
  maturity: string
  amountOffered: number
  amountAllotted: number
  amountBid: number | null
  amountAwarded: number | null
}

export interface PrimaryAllocationInput {
  auctionId: string
  amountBid: number
  amountAwarded: number
}

export interface ExternalTradeImportDto {
  added: number
  corrected: number
}

export type SvtContactRole = 'frontOffice' | 'backOffice' | 'riskControl' | 'compliance'

export interface SvtContactDto {
  role: SvtContactRole
  name: string
  email: string | null
  phone: string | null
}

export interface SvtCodeOfConductDto {
  id: string
  version: string
  text: string
  publishedAt: string
  acceptedAt: string | null
  acceptedBy: string | null
}

/** GET /svt/contacts: the declared contacts, when due, and the code of conduct. */
export interface SvtCommitmentsDto {
  contacts: SvtContactDto[]
  /** The next 31 January. */
  dueBy: string
  sent: boolean
  sentAt: string | null
  code: SvtCodeOfConductDto | null
}

/** ADMCFG: a State's minimums in percent, its suspension, its report addresses. */
export interface SvtStateCriteriaDto {
  state: string
  attendancePct: number
  awardSharePct: number
  resalePct: number
  secondarySharePct: number
  suspensionIncidents: number
  treasuryEmail: string | null
  centralBankEmail: string | null
  updatedAt: string | null
}

export type SvtStateCriteriaInput = Omit<SvtStateCriteriaDto, 'state' | 'updatedAt'>

/** GET /admin/svt-compliance: the six States, the current code, how many SVTs accepted it. */
export interface SvtComplianceSettingsDto {
  states: SvtStateCriteriaDto[]
  code: SvtCodeOfConductDto | null
  accepted: number
  svts: number
}
