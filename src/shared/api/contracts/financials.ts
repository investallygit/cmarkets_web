import type { CurrencyCode, IsoDate, IsoDateTime } from './common'

// Screens 36 and 37 (FA of a company and of a bank, seventh version; ROADMAP decisions 72 and 73)
// and the Data admin's AUDITED_REPORT, FIN_STATEMENTS and BANK_PRUDENTIAL. Amounts in millions of
// the accounts' currency, EPS and DPS in currency units.

export type FinancialStatement = 'income' | 'balance' | 'cashflow'

/**
 * Millions of the accounts' currency, currency units per share, percent, a number (the shares),
 * a multiple ("0.4 x") or days.
 */
export type FinancialLineUnit = 'amount' | 'perShare' | 'percent' | 'count' | 'multiple' | 'days'

export type StatementPeriod = 'annual' | 'halfYear'
/** The template an issuer's accounts follow: a bank's (COBAC) for the Bank sector. */
export type StatementModel = 'company' | 'bank'
export type AuditStatus = 'audited' | 'unaudited'
export type StatementState = 'draft' | 'submitted' | 'published' | 'superseded'
export type AuditOpinion = 'unqualified' | 'qualified' | 'adverse' | 'disclaimer'

/** The company template's lines (CMarket.Api FinancialTemplate), in the statements' order. */
export const TEMPLATE_LINES = {
  income: [
    'revenue',
    'externalCharges',
    'staffCosts',
    'ebitda',
    'depreciation',
    'ebit',
    'netFinancialResult',
    'incomeTax',
    'netIncome',
    'eps',
    'dps',
    'payout',
  ],
  balance: [
    'fixedAssets',
    'inventories',
    'tradeReceivables',
    'otherCurrentAssets',
    'cash',
    'currentAssets',
    'totalAssets',
    'capitalAndReserves',
    'netIncomeForYear',
    'equity',
    'financialDebt',
    'tradePayables',
    'otherCurrentLiabilities',
    'currentLiabilities',
    'totalLiabilities',
    'netDebt',
    'shares',
  ],
  cashflow: [
    'operatingCashFlow',
    'capex',
    'freeCashFlow',
    'dividendsPaid',
    'otherFlows',
    'changeInNetDebt',
    'closingCash',
  ],
} as const satisfies Record<FinancialStatement, readonly string[]>

/** The bank template's lines (COBAC, screen 37), in the statements' order. */
export const BANK_TEMPLATE_LINES = {
  income: [
    'interestIncome',
    'interestExpense',
    'netInterestIncome',
    'netFees',
    'otherNetIncome',
    'nbi',
    'operatingExpenses',
    'grossOperatingIncome',
    'costOfRisk',
    'incomeTax',
    'netIncome',
    'eps',
    'dps',
    'payout',
  ],
  balance: [
    'cashAndCentralBank',
    'interbankLoans',
    'governmentSecurities',
    'grossLoans',
    'loanProvisions',
    'netLoans',
    'otherAssets',
    'totalAssets',
    'interbankBorrowings',
    'customerDeposits',
    'otherLiabilities',
    'capitalAndReserves',
    'netIncomeForYear',
    'equity',
    'totalLiabilities',
    'shares',
  ],
} as const

export type TemplateLineCode =
  | (typeof TEMPLATE_LINES)[FinancialStatement][number]
  | (typeof BANK_TEMPLATE_LINES)['income' | 'balance'][number]

/** Section 14.7's ratios as the statements' Ratios tab lists them. */
export const RATIO_ROWS = [
  'ebitdaMarginPct',
  'netMarginPct',
  'roePct',
  'roaPct',
  'netDebtToEbitda',
  'netDebtToEquityPct',
  'interestCover',
  'workingCapitalDays',
  'currentRatio',
  'capexToRevenuePct',
  'freeCashFlow',
  'dividendCover',
] as const

export type RatioRowCode = (typeof RATIO_ROWS)[number]

/** Section 14.7's bank ratios (screen 37), as the bank model's Ratios list them. */
export const BANK_RATIO_ROWS = [
  'costToIncomePct',
  'roePct',
  'roaPct',
  'netInterestIncomeToNbiPct',
  'nplRatioPct',
  'coveragePct',
  'costOfRiskPct',
  'capitalAdequacyPct',
  'liquidityPct',
  'loansToDepositsPct',
] as const

export type BankRatioRowCode = (typeof BANK_RATIO_ROWS)[number]

/** The rows of the bank's Prudential ratios and Loan quality tabs that are not template lines. */
export type BankRowCode =
  BankRatioRowCode | 'regulatoryCapital' | 'riskWeightedAssets' | 'nonPerformingLoans'

/** GET /securities/{id}/summary: the FA header at the last fixing price. */
export interface SecuritySummaryDto {
  securityId: string
  /** The template of the issuer's accounts: FA shows the bank's panels for a bank. */
  model: StatementModel
  price: number | null
  priceDate: IsoDate | null
  /** The latest year of annual accounts published. */
  fiscalYear: number | null
  auditStatus: AuditStatus | null
  pe: number | null
  priceToBook: number | null
  evToEbitda: number | null
  yieldPct: number | null
  roePct: number | null
  netDebtToEbitda: number | null
  /** A bank's, as its prudential disclosure published it. */
  capitalAdequacyPct: number | null
  /** A bank's cost / income ratio. */
  costToIncomePct: number | null
}

/** A column of the statements: a year or a half-year, its audit, the version shown. */
export interface FinancialPeriodDto {
  fiscalYear: number
  period: StatementPeriod
  auditStatus: AuditStatus
  versionId: string
  version: number
  publishedAt: IsoDateTime
}

/** A CMarket adjustment ◆: what it adds to the published figure, and why. */
export interface FinancialAdjustmentDto {
  fiscalYear: number
  period: StatementPeriod
  lineItem: TemplateLineCode
  amount: number
  published: number
  explanation: string
}

export interface FinancialRowDto {
  code: TemplateLineCode | RatioRowCode | BankRowCode
  unit: FinancialLineUnit
  /** A subtotal shown in amber. */
  emphasis: boolean
  /** One per column, oldest first. */
  values: (number | null)[]
  /** The last column against the one before: percent, or points for a percentage. */
  change: number | null
  /** The columns whose figure carries a ◆ adjustment. */
  adjusted: number[]
}

/** A bank's own tabs: its prudential ratios as published, its loan quality. */
export type FinancialsStatement = FinancialStatement | 'ratios' | 'prudential' | 'loans'

/** GET /securities/{id}/financials?statement=&period=annual|half&years=&published=&version=&model= */
export interface FinancialsDto {
  securityId: string
  model: StatementModel
  statement: FinancialsStatement
  period: StatementPeriod
  currency: CurrencyCode
  /** The figures as published, the adjustments left out. */
  published: boolean
  periods: FinancialPeriodDto[]
  rows: FinancialRowDto[]
  adjustments: FinancialAdjustmentDto[]
}

export interface FinancialVersionDto {
  id: string
  fiscalYear: number
  period: StatementPeriod
  version: number
  state: StatementState
  auditStatus: AuditStatus
  publishedAt: IsoDateTime | null
  enteredBy: string | null
  approvedBy: string | null
}

/** Half-year accounts by 30 September, a year's by 30 June of the next. */
export interface NextPublicationDto {
  fiscalYear: number
  period: StatementPeriod
  due: IsoDate
}

/** GET /securities/{id}/financials/source: where the figures come from. */
export interface FinancialSourceDto {
  securityId: string
  fiscalYear: number | null
  auditStatus: AuditStatus | null
  opinion: AuditOpinion | null
  auditor: string | null
  publishedOn: IsoDate | null
  standard: string | null
  version: number | null
  approvedAt: IsoDateTime | null
  /** GET /securities/{id}/financials/reports/{reportId}: the audited report's PDF. */
  reportId: string | null
  reportFileName: string | null
  adjustments: FinancialAdjustmentDto[]
  next: NextPublicationDto | null
  versions: FinancialVersionDto[]
}

/** A year of section 14.7's ratios (GET /securities/{id}/ratios, years). */
export interface CompanyRatiosDto {
  fiscalYear: number
  ebitdaMarginPct: number | null
  netMarginPct: number | null
  roePct: number | null
  roaPct: number | null
  netDebt: number | null
  netDebtToEbitda: number | null
  netDebtToEquityPct: number | null
  interestCover: number | null
  workingCapitalDays: number | null
  currentRatio: number | null
  capexToRevenuePct: number | null
  freeCashFlow: number | null
  dividendCover: number | null
}

/** A year of section 14.7's bank ratios (GET /securities/{id}/ratios?model=bank, bankYears). */
export interface BankRatiosDto {
  fiscalYear: number
  costToIncomePct: number | null
  roePct: number | null
  /** To two decimals, as the cost of risk. */
  roaPct: number | null
  netInterestIncomeToNbiPct: number | null
  nplRatioPct: number | null
  coveragePct: number | null
  costOfRiskPct: number | null
  /** As the bank published it, not recalculated. */
  capitalAdequacyPct: number | null
  liquidityPct: number | null
  loansToDepositsPct: number | null
}

/** The COBAC's minimums (ADMCFG), shown for guidance until the spec author confirms them. */
export interface CobacThresholdsDto {
  capitalMinPct: number
  liquidityMinPct: number
}

/** GET /analysis/compare?model=bank: a bank's latest year (screen 37's listed banks). */
export interface BankComparisonDto {
  fiscalYear: number
  costToIncomePct: number | null
  nplRatioPct: number | null
  capitalAdequacyPct: number | null
  roePct: number | null
}

// --- The Data admin's entry (GET/POST /data/financials/...) -------------------------------

export interface TemplateLineDto {
  code: TemplateLineCode
  statement: FinancialStatement
  unit: FinancialLineUnit
  computed: boolean
  emphasis: boolean
}

export interface StatementTemplateDto {
  model: StatementModel
  lines: TemplateLineDto[]
}

export interface AuditReportDto {
  id: string
  securityId: string
  securityCode: string
  fiscalYear: number
  publishedOn: IsoDate
  auditor: string
  opinion: AuditOpinion
  standard: string
  fileName: string
  length: number
  uploadedAt: IsoDateTime
  uploadedBy: string | null
}

export interface AuditReportInput {
  securityId: string
  fiscalYear: number
  publishedOn: IsoDate
  auditor: string
  opinion: AuditOpinion
  standard?: string
  file: File
}

export interface StatementLineDto {
  lineItem: TemplateLineCode
  value: number
  sourcePage: number | null
  /** The prior year as the report restates it in its comparative column. */
  priorYear: number | null
}

export interface StatementAdjustmentDto {
  id: string
  lineItem: TemplateLineCode
  amount: number
  explanation: string
}

export type StatementCheckKind = 'balance' | 'netIncome' | 'cash'
export type StatementCheckOutcome = 'passed' | 'failed' | 'notApplicable'

export interface StatementCheckDto {
  kind: StatementCheckKind
  outcome: StatementCheckOutcome
  left: number | null
  right: number | null
}

/** A comparative more than 1% from the year published: flagged, not blocking. */
export interface ComparativeGapDto {
  lineItem: TemplateLineCode
  restated: number
  published: number
  gapPct: number
}

export interface StatementCheckResultDto {
  checks: StatementCheckDto[]
  gaps: ComparativeGapDto[]
  passed: boolean
}

export interface StatementEntryDto {
  id: string
  securityId: string
  securityCode: string
  model: StatementModel
  fiscalYear: number
  period: StatementPeriod
  auditStatus: AuditStatus
  version: number
  state: StatementState
  currency: CurrencyCode
  auditReportId: string | null
  enteredById: string | null
  enteredBy: string | null
  enteredAt: IsoDateTime
  submittedAt: IsoDateTime | null
  approvedBy: string | null
  publishedAt: IsoDateTime | null
  returnReason: string | null
  lines: StatementLineDto[]
  adjustments: StatementAdjustmentDto[]
  /** Every line, those entered and those worked out, as published. */
  figures: Partial<Record<TemplateLineCode, number>>
  checks: StatementCheckResultDto
}

export interface StatementEntrySummaryDto {
  id: string
  securityId: string
  securityCode: string
  model: StatementModel
  fiscalYear: number
  period: StatementPeriod
  auditStatus: AuditStatus
  version: number
  state: StatementState
  enteredById: string | null
  enteredBy: string | null
  enteredAt: IsoDateTime
  submittedAt: IsoDateTime | null
  approvedBy: string | null
  publishedAt: IsoDateTime | null
  lines: number
}

export interface StatementEntryCreateInput {
  securityId: string
  fiscalYear: number
  period: StatementPeriod
  auditStatus: AuditStatus
  auditReportId: string | null
}

export interface StatementEntryInput {
  auditStatus: AuditStatus
  auditReportId: string | null
  lines: {
    lineItem: TemplateLineCode
    value: number
    sourcePage: number | null
    priorYear: number | null
  }[]
  adjustments: { lineItem: TemplateLineCode; amount: number; explanation: string }[]
}

/** A bank's prudential disclosure (BANK_PRUDENTIAL), as published; amounts in millions. */
export interface BankPrudentialDto {
  id: string
  securityId: string
  securityCode: string
  fiscalYear: number
  period: StatementPeriod
  capitalAdequacyPct: number | null
  oneMonthLiquidityPct: number | null
  regulatoryCapital: number | null
  riskWeightedAssets: number | null
  nonPerformingLoans: number | null
  /** The disclosure it comes from ("2025 annual report, p. 46"). */
  source: string | null
  enteredAt: IsoDateTime
  enteredBy: string | null
}

/** PUT /data/financials/prudential: entered again, it replaces the figures. */
export interface BankPrudentialInput {
  securityId: string
  fiscalYear: number
  period: StatementPeriod
  capitalAdequacyPct: number | null
  oneMonthLiquidityPct: number | null
  regulatoryCapital: number | null
  riskWeightedAssets: number | null
  nonPerformingLoans: number | null
  source: string | null
}
