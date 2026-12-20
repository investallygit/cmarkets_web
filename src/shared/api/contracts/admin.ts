import type { SignUpDocument } from './auth'
import type { CurrencyCode, IsoDate, IsoDateTime } from './common'
import type { FxCurrencyDto } from './fx'
import type { MacroCountryDto, MacroIndicatorInfoDto } from './macro'
import type {
  AccountType,
  ClientAccountType,
  OtpChannel,
  Permission,
  UserLanguage,
  VerificationStatus,
  VerifiedAccountType,
} from './me'
import type { ConversationKind, ConversationReportReason, MessageDto } from './messaging'
import type { OrganizationRole } from './organization'
import type { ContactRules, ProfileReportReason, SpecialtyDto } from './profiles'
import type {
  ContentReportReason,
  PayoutDto,
  PublicationStatus,
  PublicationSubjectDto,
} from './research'
import type { BillingCycle, SubscriptionStatus } from './subscription'

// Administration, under /admin and for the Admin only (spec sections 9, screen 9, and 10).

export type AccountStatus = 'active' | 'suspended'

/**
 * Filter of the accounts list: an Analyst, a Journalist or a CEO waiting for an Admin's approval
 * is under review.
 */
export const ACCOUNT_LIST_STATUSES = ['active', 'review', 'suspended'] as const
export type AccountListStatus = (typeof ACCOUNT_LIST_STATUSES)[number]

/** ?sort= of GET /admin/users, "-" first for a descending order. */
export const ADMIN_USER_SORTS = [
  'name',
  'email',
  'type',
  'organization',
  'status',
  'createdAt',
  'lastLoginAt',
] as const
export type AdminUserSort = (typeof ADMIN_USER_SORTS)[number]

/** GET /admin/users?type=&status=&q=&sort=: one account of the list. */
export interface AdminUserDto {
  id: string
  displayName: string
  email: string
  accountType: AccountType
  organization: { id: string; name: string } | null
  status: AccountStatus
  verificationStatus: VerificationStatus | null
  createdAt: IsoDateTime
  lastLoginAt: IsoDateTime | null
}

/** GET /admin/users/counts: the active accounts by type, for the counters of screen 9. */
export type AccountCountsDto = Record<AccountType, number>

/** Who decided and when: the status of an Analyst, a Journalist or a CEO, a suspension. */
export interface AdminDecisionDto {
  at: IsoDateTime
  by: string
  reason: string | null
}

/** The plan that covers the account, its own or its organisation's. */
export interface AdminSubscriptionDto {
  planName: string
  status: SubscriptionStatus
  billingCycle: BillingCycle | null
  /** First day after the period or the trial. */
  periodEnd: IsoDate
  paidBy: 'user' | 'organization'
}

/** GET /admin/users/{id}: type, subscription, logins, purchases, publications. */
export interface AdminUserDetailsDto extends AdminUserDto {
  phone: string | null
  language: UserLanguage
  timeZone: string
  organizationRole: OrganizationRole | null
  verificationDecision: AdminDecisionDto | null
  subscription: AdminSubscriptionDto | null
  /** Login codes go by e-mail or SMS; mandatory for employees (spec section 12). */
  twoFactor: { channel: OtpChannel; mandatory: boolean }
  /** The place comes from the address the login came from. */
  lastLogin: { at: IsoDateTime; place: string } | null
  /** Research bought by a client. */
  purchases: { count: number; amount: number } | null
  /** An Analyst's publications and sales. */
  publishing: {
    publications: number
    withdrawn: number
    sales: number
    revenue: number
  } | null
  /**
   * A client's reports: on their publications, their profile and their direct conversations;
   * referred to the Admin past the threshold of open ones (spec section 15).
   */
  reportsReceived: { total: number; open: number; referred: boolean } | null
  suspension: AdminDecisionDto | null
  /** A sign-up's link opened, or an Admin's account; a temporary password unchanged (decision 128). */
  emailVerified: boolean
  mustChangePassword: boolean
  /** POST /admin/users' answer where no e-mail leaves the server (demo): the e-mail's password. */
  demoTemporaryPassword: string | null
}

/**
 * POST /admin/users. Employee accounts (Data admin, Admin) belong to CMarket and log in with a
 * code every time; a temporary password goes by e-mail, changed at the first login.
 */
export interface AdminUserCreateDto {
  displayName: string
  email: string
  accountType: AccountType
  organizationId: string | null
  phone: string | null
  language: UserLanguage
}

/** PUT /admin/users/{id}/type */
export interface AccountTypeChangeDto {
  accountType: AccountType
}

/** Suspend, reactivate, reject a request, take a publication down: the reason is logged. */
export interface AdminReasonDto {
  reason: string
}

/**
 * GET /admin/analyst-requests?status=: the sign-up of an Analyst, a Journalist or a CEO and its
 * supporting documents (the spec names the endpoint after the Analysts only).
 */
export interface AnalystRequestDto {
  /** The account's id. */
  id: string
  accountType: VerifiedAccountType
  displayName: string
  email: string
  organization: string | null
  requestedAt: IsoDateTime
  documents: { kind: SignUpDocument; fileName: string; size: number }[]
  status: VerificationStatus
  decision: AdminDecisionDto | null
}

export interface ModerationReportDto {
  id: string
  reason: ContentReportReason
  comment: string
  reportedAt: IsoDateTime
  reportedBy: string
}

/** GET /admin/publications?status=pending|reported: the moderation queue. */
export interface ModerationItemDto {
  publicationId: string
  kind: 'pending' | 'reported'
  title: string
  analyst: { id: string; displayName: string }
  subject: PublicationSubjectDto | null
  status: PublicationStatus
  /** When it was submitted, or the latest report. */
  since: IsoDateTime
  /** The analyst's first publication, reviewed before it goes live whatever the mode. */
  firstPublication: boolean
  /** The reports not dealt with yet, newest first. */
  reports: ModerationReportDto[]
}

/** What the reports of the directory and the messaging are about (spec section 15). */
export type ReportedItemType = 'profile' | 'conversation'

export interface AdminReportDto {
  id: string
  reason: ProfileReportReason | ConversationReportReason
  comment: string
  reportedAt: IsoDateTime
  reportedBy: { userId: string; displayName: string; accountType: AccountType }
}

/** The account reports are about: a profile's, or the other member of a direct conversation. */
export interface ReportedAccountDto {
  userId: string
  displayName: string
  accountType: AccountType
  status: AccountListStatus
  /** The open reports on its profile and its direct conversations. */
  openReports: number
  /** Past the Admin's threshold of open reports: referred to the Admin. */
  referred: boolean
}

/**
 * GET /admin/reports?type=profile|conversation: a profile or a conversation with the reports not
 * dealt with yet, the newest first; the prototype groups the reports by what they are about.
 */
export interface ReportedItemDto {
  type: ReportedItemType
  /** The profile's user id, or the conversation's id. */
  id: string
  /** The profile's name, the group's, or the members of a direct conversation. */
  title: string
  /** Null for a group, whose reports are about no one in particular. */
  account: ReportedAccountDto | null
  conversation: { kind: ConversationKind; memberCount: number } | null
  /** The latest report. */
  since: IsoDateTime
  reports: AdminReportDto[]
}

/** GET /admin/conversations/{id}: a reported conversation only, each reading logged. */
export interface AdminConversationDto {
  id: string
  kind: ConversationKind
  title: string
  createdAt: IsoDateTime
  members: { userId: string; displayName: string; accountType: AccountType; left: boolean }[]
  /** The oldest first, as their members see them; a deleted message stays deleted. */
  messages: MessageDto[]
}

export interface QuotaDto {
  portfolios: number | null
  alerts: number | null
}

/** A risk-free rate of a currency, in percent a year. */
export interface RiskFreeRateDto {
  currency: string
  ratePct: number
}

/** GET / PUT /admin/settings: quotas, research pricing and moderation, risk-free rates, XAF curve. */
export interface PlatformSettingsDto {
  /** null means unlimited. The SVT has none: no portfolio, no alert. */
  quotas: Record<Exclude<AccountType, 'svt'>, QuotaDto>
  /** XAF. */
  minPrice: number
  maxPrice: number
  commissionPct: number
  moderation: 'before' | 'after'
  /** R_f of the Sharpe ratio (spec section 14.3): the XAF rate, a portfolio's. */
  riskFreeRatePct: number
  /**
   * The rates of the other trading currencies, which an ETF's Sharpe ratio is worked out on (spec
   * section 14.5): EUR, USD and GBP.
   */
  riskFreeRates: RiskFreeRateDto[]
  /**
   * The CEMAC state whose sovereign curve the XAF bonds' spreads are read on (spec section 14.4,
   * "Reference curve per currency, set by the Admin"): "CM" by default.
   */
  xafReferenceCurve: string
  /** A point of a CEMAC yield curve older than this many days is marked stale (spec section 11): 90 by default. */
  curveStaleDays: number
  /**
   * Whether DEBT shows the agencies' sovereign ratings (screen 35, sixth version): off until their
   * licences are confirmed (ROADMAP decision 60).
   */
  sovereignRatings: boolean
  /**
   * Whether CAL loads and shows EODHD's international events (screen 32, sixth version): off until
   * the licence and the key's plan are checked (ROADMAP decision 57).
   */
  internationalEvents: boolean
  /**
   * The COBAC thresholds FA shows beside a bank's capital and one-month liquidity ratios (screen
   * 37, seventh version; ROADMAP decision 73): 10.5% and 100% by default, for guidance.
   */
  cobacCapitalMinPct: number
  cobacLiquidityMinPct: number
  /**
   * The sessions within which LIQ counts a portfolio's government securities and ETFs as sold
   * (screen 38, seventh version; ROADMAP decision 74): 5, a week, by default.
   */
  liquidWithinSessions: number
  updatedAt: IsoDateTime | null
  updatedBy: string | null
}

export type PlatformSettingsUpdateDto = Omit<PlatformSettingsDto, 'updatedAt' | 'updatedBy'>

/**
 * GET / PUT /admin/settings/directory, the prototype's: what spec section 15 lets the Admin set,
 * without an endpoint in the spec.
 */
export interface DirectorySettingsDto {
  /** The rules of a profile whose owner never chose theirs. */
  defaultContactRules: ContactRules
  /** New conversations a client may open a day. */
  newConversationsPerDay: Record<ClientAccountType, number>
  /** An account is referred to the Admin beyond this many open reports. */
  reportThreshold: number
  updatedAt: IsoDateTime | null
  updatedBy: string | null
}

export type DirectorySettingsUpdateDto = Omit<DirectorySettingsDto, 'updatedAt' | 'updatedBy'>

/**
 * GET / PUT /admin/macro/settings (spec section 10, "Comparison countries, tile indicators,
 * currencies shown"): the currencies of FX's cross rates against the XAF, in the table's order, and
 * of its matrix, with the currencies they may hold (the euro and the franc, the matrix's only, then
 * the ECB's); ECO's comparison countries, in the selector's order, and the indicators of its six
 * tiles, with the countries and the indicators they may name; who saved them last.
 */
export interface MacroSettingsDto {
  /** ISO codes of the ECB's currencies: USD, GBP, CHF, JPY, CNY, ZAR, INR, TRY, BRL, CAD by default. */
  fxCurrencies: CurrencyCode[]
  /** ISO codes, the euro and the franc too: EUR, USD, GBP, CNY, XAF by default. */
  matrixCurrencies: CurrencyCode[]
  currencies: FxCurrencyDto[]
  /** World Bank codes, after the CEMAC's six and Sub-Saharan Africa: NGA, FRA by default (8 at most). */
  comparisonCountries: string[]
  /** Six indicator codes: gdpGrowth, inflation, gdpPerCapitaUsd, governmentDebt, exports, population. */
  tileIndicators: string[]
  /** The countries offered for comparison. */
  countries: MacroCountryDto[]
  /** The 37 indicators ECO offers. */
  indicators: MacroIndicatorInfoDto[]
  updatedAt: IsoDateTime | null
  updatedBy: string | null
}

export type MacroSettingsUpdateDto = Pick<
  MacroSettingsDto,
  'fxCurrencies' | 'matrixCurrencies' | 'comparisonCountries' | 'tileIndicators'
>

/** GET /admin/specialties, the prototype's: the closed list, with the profiles listing each. */
export interface AdminSpecialtyDto extends SpecialtyDto {
  profiles: number
}

/** POST /admin/specialties · PUT /admin/specialties/{id}: the name in French and English. */
export interface SpecialtyInputDto {
  name: SpecialtyDto['name']
}

/** GET / PUT /admin/roles/{role}/permissions */
export interface RolePermissionsDto {
  role: AccountType
  permissions: Permission[]
}

/** GET /admin/payouts?month=&status=&analystId=: one analyst's month. */
export interface AdminPayoutDto extends PayoutDto {
  /** analystId:YYYY-MM */
  id: string
  analyst: { id: string; displayName: string }
  paidBy: string | null
}

/** What the audit log records (spec section 12): each action of a Data admin or an Admin. */
export const AUDIT_ACTIONS = [
  'user-create',
  'user-type',
  'user-suspend',
  'user-reactivate',
  'user-reset-mfa',
  'status-approve',
  'status-reject',
  'publication-approve',
  'publication-keep',
  'publication-takedown',
  'settings-update',
  'permissions-update',
  'payout-paid',
  'report-dismiss',
  'conversation-read',
  'specialty-add',
  'specialty-rename',
  'specialty-remove',
  'import-publish',
  'import-rollback',
  'import-discard',
  'price-correct',
  'news-publish',
  'news-edit',
  'document-publish',
  'document-edit',
  'news-approve',
  'news-keep',
  'news-takedown',
  'news-retype',
  'news-source-update',
  'news-settings-update',
  'publisher-save',
  'publisher-remove',
  'ingest-client-create',
  'ingest-client-revoke',
  'news-statement-status',
  'news-statement-request',
  'news-statement-recalculate',
  'news-dispute-resolve',
  'news-anomaly-decide',
  'news-payment-terms',
  'news-payment-settings-update',
  'subscription-extend',
  'subscription-plan',
  'subscription-suspend',
  'subscription-reactivate',
  'invoice-resend',
  'security-describe',
  /** A commodity's names, texts, CEMAC countries or related securities (CORR, screen 21). */
  'commodity-describe',
  /** An index's French or English description (screen 31, fifth version). */
  'index-describe',
  /** An RFQ completion case neutralised, a dispute of one turned down (sixth version, step 62). */
  'rfq-case-neutralize',
  'rfq-dispute-reject',
  /** An audited report uploaded, accounts published or sent back (seventh version, screen 36). */
  'audit-report-upload',
  'statements-publish',
  'statements-return',
  /** A bank's prudential disclosure entered on IMP FIN (BANK_PRUDENTIAL, screen 37). */
  'bank-prudential-save',
  /** A share's free float entered on IMP FIN (LIQ's turnover, screen 38). */
  'free-float-save',
  /**
   * CMarkets Payments (ROADMAP step 81): a transfer confirmed or rejected by the Payment admin, the
   * automatic rule saved, the numbers the clients pay to, a phone registered or revoked.
   */
  'mobile-money-confirm',
  'mobile-money-reject',
  'mobile-money-rule-save',
  'mobile-money-numbers',
  'payment-device-create',
  'payment-device-revoke',
  'payment-bank-save',
  /**
   * A bank transfer confirmed by the Payment admin (step 83): a payment's, or a renewal's invoice
   * due, its money seen on CMarkets' account.
   */
  'bank-transfer-confirm',
  /** An organisation's AML check recorded by the Admin on USER (ROADMAP decision 113). */
  'organization-aml-check',
  /** A public bond issue of APE and a calendar event entered in CORR (sixth version). */
  'public-offer-save',
  'public-offer-delete',
  'calendar-event-save',
  'calendar-event-delete',
  /** A Treasury's payment incident entered, corrected or removed in CORR (ROADMAP step 98). */
  'payment-incident-save',
  'payment-incident-delete',
  /**
   * CMarket's staff reading an organisation's agreement (once a day) or downloading an SVT's report
   * (spec section 17; ROADMAP decision 113, step 99).
   */
  'agreement-read',
  'svt-report-read',
  /** ADMCFG's backups (ROADMAP decision 124): made, downloaded, uploaded, deleted, restored. */
  'backup-create',
  'backup-download',
  'backup-upload',
  'backup-delete',
  'backup-restore',
] as const
export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export type AuditTargetType =
  | 'user'
  | 'publication'
  | 'import'
  | 'price'
  | 'news'
  | 'document'
  | 'settings'
  | 'role'
  | 'payout'
  | 'profile'
  | 'conversation'
  | 'specialty'
  | 'newsSource'
  | 'publisher'
  | 'ingestClient'
  | 'newsStatement'
  | 'clickAnomaly'
  /** A subscription, by its payer: the user's own or the organisation's (SUBS). */
  | 'subscription'
  | 'invoice'
  /** A security, by its id (CORR's description). */
  | 'security'
  /** A market index, by its code (its description, fifth version). */
  | 'index'
  /** An RFQ completion case, by its id, labelled by its agreement's or request's number. */
  | 'rfqCase'
  /** CMarkets Payments (ROADMAP step 81): a transfer, the automatic rule, a phone. */
  | 'mobileMoneyDeposit'
  | 'mobileMoneyRule'
  | 'paymentDevice'
  /** A payment by bank transfer, by its id, labelled by its plan or publication (step 83). */
  | 'payment'
  /** A client organisation, by its id (its AML check, ROADMAP decision 113). */
  | 'organization'
  /** A public bond issue, a calendar event, a payment incident, by its id (CORR). */
  | 'publicOffer'
  | 'calendarEvent'
  | 'paymentIncident'
  /** An RFQ agreement, an SVT's report, read by CMarket's staff (step 99). */
  | 'agreement'
  | 'svtReport'
  /** A backup of the data, labelled by its archive's name and the parts concerned (step 109). */
  | 'backup'

/** What a change is about; `scope` says which account type, permission or security. */
export const AUDIT_FIELDS = [
  'accountType',
  'status',
  'verificationStatus',
  'twoFactorChannel',
  'organization',
  'portfolios',
  'alerts',
  'minPrice',
  'maxPrice',
  'commissionPct',
  'moderation',
  'riskFreeRatePct',
  'contactRule',
  'newConversations',
  'reportThreshold',
  'reports',
  'permission',
  'payout',
  'publicationStatus',
  'importStatus',
  'rows',
  'open',
  'high',
  'low',
  'close',
  'volume',
  'title',
  'name',
  'newsStatus',
  'newsType',
  'shortName',
  'website',
  'language',
  'verified',
  'ratePerClick',
  'monthlyCap',
  'flashQuota',
  'logo',
  'confidenceThreshold',
  'viewsPerHour',
  'domain',
  'addresses',
  'hourlyQuota',
  'statementStatus',
  'amountDue',
  'decision',
  'effectiveFrom',
  'minimumPayment',
  'fourEyesThreshold',
  'disputeWindow',
  'calculationDay',
  'calculationTime',
  'spikeFactor',
  'sharedAddressAccounts',
  'xafReferenceCurve',
  'curveStaleDays',
  'cobacCapitalMinPct',
  'cobacLiquidityMinPct',
  'liquidWithinSessions',
  'freeFloatPct',
  'plan',
  'billingCycle',
  'periodEnd',
  /** A security's description, its language (fr, en) in the scope. */
  'description',
  /** FX's currencies against the XAF and those of its matrix, as "USD, GBP, CHF". */
  'fxCurrencies',
  'matrixCurrencies',
  /** ECO's comparison countries ("NGA, FRA") and the indicators of its tiles ("gdpGrowth, inflation"). */
  'comparisonCountries',
  'tileIndicators',
  /** A commodity's CEMAC countries ("GA, CG") and related securities ("SIAT, GAB-6.50-2028"). */
  'countries',
  'relatedSecurities',
  /**
   * The RFQ's switch, its minimum trading amount (XAF), how long a link's confirmation holds
   * (months), and the licensed SVTs ("Bank D (back-office@bank-d.example); Bank H (…, off)").
   */
  'rfqEnabled',
  'minimumTradingAmount',
  'linkValidity',
  'licensedSvts',
  /**
   * The BEAC's daily report (ROADMAP step 47): its send time ("18:00"), the BEAC's address, the
   * copies ("a@x.example; b@y.example") and the nil report.
   */
  'reportSendTime',
  'beacAddress',
  'reportCopies',
  'nilReport',
  /** The SVTs' approval window, as "60 min · 16:00 · 10:00" (ROADMAP step 45). */
  'approvalWindow',
  /** The CMarket curve fed by the concluded agreements, and from which face in XAF (step 49). */
  'curveFeed',
  'curveFeedMinimum',
  /** The completion ratios' window, in months (ROADMAP step 62). */
  'completionWindow',
  /** The back offices' window and the two signatures' threshold (ROADMAP step 95). */
  'backOfficeRules',
  /** A State's SVT criteria and the code of conduct's version (ROADMAP step 97). */
  'svtCriteria',
  'svtCodeOfConduct',
  'sovereignRatings',
  'internationalEvents',
  /** CMarkets Payments' rule (ROADMAP step 81): its threshold, its total over its window, active. */
  'amountThreshold',
  'rollingCapAmount',
  'rollingWindowMinutes',
  'active',
  /** The numbers the clients pay to, as "Orange +237699000000 (CMarkets SA)". */
  'receivingNumbers',
  /** The payment a transfer paid, by its id. */
  'payment',
  /** CMarkets' bank account, as "Bank, holder, IBAN, BIC" (ROADMAP step 82). */
  'bankAccount',
  /** The legal documents, their language in the scope, by the length of their HTML (step 100). */
  'termsOfUse',
  'privacyPolicy',
] as const
export type AuditField = (typeof AUDIT_FIELDS)[number]

export type AuditValue = string | number | boolean | null

export interface AuditChangeDto {
  field: AuditField
  /** The account type of a quota, the permission of a role. */
  scope: string | null
  before: AuditValue
  after: AuditValue
}

/** GET /admin/audit-log?userId=&action=&from=&to=: who, what, when, value before and after. */
export interface AuditEntryDto {
  id: string
  at: IsoDateTime
  actor: { id: string; displayName: string; accountType: AccountType }
  action: AuditAction
  target: { type: AuditTargetType; id: string; label: string }
  changes: AuditChangeDto[]
  reason: string | null
}

/** What an Admin does with the demo data from ADMCFG (client's question of 28 November 2026). */
export type DemoDataAction = 'restore' | 'remove'

/**
 * Why neither action is offered: a SQLite database, the setting off (production), or the Data
 * admin's real files loaded (BVMAC's and BEAC's rows are no longer only the demo's).
 */
export type DemoDataBlocker = 'provider' | 'disabled' | 'dataAdminFiles'

/** The demo's rows by area, as GET /admin/demo-data counts them. */
export interface DemoDataCountsDto {
  /** The demo's accounts beyond the kept logins (the real accounts never count). */
  accounts: number
  securities: number
  /** The news outside EODHD's international feed. */
  news: number
  conversations: number
  publications: number
  requests: number
}

/** An action: who started it, when, how it ended (`succeeded` null while it runs). */
export interface DemoDataRunDto {
  action: DemoDataAction
  startedBy: string
  startedAt: string
  finishedAt: string | null
  succeeded: boolean | null
  error: string | null
}

/** GET /admin/demo-data; POST /admin/demo-data/{restore|remove} answers it too (202). */
export interface DemoDataDto {
  blocker: DemoDataBlocker | null
  present: boolean
  counts: DemoDataCountsDto
  /** The demo logins a removal keeps, with their organisations and plans. */
  keptLogins: string[]
  running: DemoDataRunDto | null
  last: DemoDataRunDto | null
}
