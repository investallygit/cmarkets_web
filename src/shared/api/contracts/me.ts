import type { IsoDate } from './common'
import type { DeskRole } from './organization'

/**
 * Spec section 12. The first seven are clients, the News provider added by the third version;
 * the SVT, added by the fourth, approves the RFQ's agreements for its bank, created by an Admin
 * (ROADMAP decision 16); Data admin, Payment admin (ROADMAP step 81) and Admin are CMarket employees.
 */
export const ACCOUNT_TYPES = [
  'student',
  'analyst',
  'manager',
  'trader',
  'journalist',
  'ceo',
  'newsProvider',
  'svt',
  'dataAdmin',
  // The payments team (ROADMAP step 81): an employee who works in the CMarkets Payments app.
  'paymentAdmin',
  'admin',
] as const
export type AccountType = (typeof ACCOUNT_TYPES)[number]

/** Types a client chooses at sign-up; an Admin creates the employee accounts (spec section 12). */
export const CLIENT_ACCOUNT_TYPES = [
  'student',
  'analyst',
  'manager',
  'trader',
  'journalist',
  'ceo',
  'newsProvider',
] as const
export type ClientAccountType = (typeof CLIENT_ACCOUNT_TYPES)[number]

/**
 * Types whose status an Admin approves after the sign-up, which brings the VERIFIED badge:
 * identity and background for an Analyst, a press card or an employer letter for a Journalist,
 * a proof of position for a CEO, a letter from the media and the signed content agreement for a
 * News provider (spec section 12).
 */
export const VERIFIED_ACCOUNT_TYPES = ['analyst', 'journalist', 'ceo', 'newsProvider'] as const
export type VerifiedAccountType = (typeof VERIFIED_ACCOUNT_TYPES)[number]

/** Modules of the subscription plans (spec section 6). */
export const MODULES = ['monitoring', 'analysis', 'portfolio'] as const
export type ModuleCode = (typeof MODULES)[number]

export type UserLanguage = 'fr' | 'en'

/** Where the one-time login codes go. */
export type OtpChannel = 'email' | 'sms'

/** Keys of the API's permission-based authorization policies (spec section 12). */
export const PERMISSIONS = [
  'market:read',
  'market:realtime',
  'market:intraday',
  'analysis:read',
  'analysis:export',
  'analysis:save',
  'portfolios:read',
  'portfolios:write',
  'portfolios:reports',
  'portfolios:optimize',
  'alerts:write',
  'research:read',
  'research:buy',
  'publications:write',
  'publications:earnings',
  'directory:list',
  'directory:profile',
  'messages:write',
  'news:write',
  'news:stats',
  'news:moderate',
  'news:payments',
  'data:import',
  'content:publish',
  // The descriptions of the securities and the indices: the Data admin, an Analyst of CMarket
  // (fifth version, ROADMAP decision 40).
  'descriptions:write',
  'users:manage',
  'subscriptions:manage',
  'moderation:manage',
  'settings:manage',
  'audit:read',
  'payouts:manage',
  // The RFQ (ROADMAP decision 18): a Trader's or a Manager's links to the SVTs, then its requests;
  // the SVT's trader links, then its approvals; the organisation's requests, read (its CEO too).
  // Taken away while the RFQ is off (decision 24), but rfq:report, the Admin's compliance export.
  'rfq:trade',
  'svt:approve',
  'rfq:read',
  'rfq:report',
  // The mobile money transfers read from the SMS of CMarket's phones, the rule, the numbers the
  // clients pay to (ROADMAP step 81): the Payment admin and the Admin, in CMarkets Payments.
  'payments:manage',
  // The desk roles of the eighth version (ROADMAP decision 102), outside the matrix: the Back
  // Office's and the Middle Office's post-trade, the Middle Office's limits.
  'posttrade:read',
  'posttrade:write',
  'limits:write',
] as const
export type Permission = (typeof PERMISSIONS)[number]

/** GET /me */
export interface MeDto {
  id: string
  displayName: string
  email: string
  accountType: AccountType
  organization: { id: string; name: string } | null
  language: UserLanguage
  /** IANA time zone in which the user reads dates and times; the session clock stays in Douala. */
  timeZone: string
  /** For SMS alerts and SMS login codes. */
  phone: string | null
  twoFactorChannel: OtpChannel
  /** Resolved by the server from the role → permission table the Admin edits. */
  permissions: Permission[]
  /** null means unlimited. */
  quotas: { portfolios: number | null; alerts: number | null }
  /**
   * An Analyst, a Journalist, a CEO or a News provider is verified once an Admin approved the status, which
   * brings the VERIFIED badge; an Analyst then publishes (spec section 12). Null for the others.
   */
  verificationStatus: VerificationStatus | null
  /** Modules of the plan or the free trial that covers the user; all of them for employees. */
  modules: ModuleCode[]
  /** First day after the free trial, while it runs. */
  trialEndsAt: IsoDate | null
  /** What the screens remember for the user (PUT /me/preferences). */
  preferences: MePreferencesDto
  /**
   * The user's own type while an Admin or a Data admin views CMarkets as `accountType`, read only
   * (the X-View-As header, ROADMAP step 89); null otherwise.
   */
  viewedFrom: AccountType | null
  /** The types the user may view CMarkets as: the Admin's and the Data admin's; empty otherwise. */
  viewAsRoles: AccountType[]
  /** The desk roles in the organisation (ROADMAP decision 102); none while viewing as another type. */
  deskRoles: DeskRole[]
  /**
   * The password is the temporary one e-mailed when an Admin opened the account (ROADMAP decision
   * 128): the user chooses another before anything else, the API answering nothing else until then
   * (403, code `passwordChangeRequired`).
   */
  mustChangePassword: boolean
}

/** What the screens remember for the user: RFQ ORG's "My RFQs only" (seventh version, step 72). */
export interface MePreferencesDto {
  rfqMineOnly: boolean
}

export type VerificationStatus = 'pending' | 'approved' | 'rejected'

/** PUT /me: the profile edited in CFG. */
export interface MeUpdateDto {
  displayName: string
  phone: string | null
  language: UserLanguage
  timeZone: string
  twoFactorChannel: OtpChannel
}

/** PUT /me/password: the user's other sessions are logged out. */
export interface PasswordChangeDto {
  currentPassword: string
  newPassword: string
}

/** One panel of a workspace grid, in grid units. */
export interface LayoutItemDto {
  i: string
  x: number
  y: number
  w: number
  h: number
}

/** How the panels of a screen are arranged, which a layout saved under a name keeps too. */
export interface LayoutArrangementDto {
  /** Hidden panels keep theirs, to come back to it. */
  items: LayoutItemDto[]
  /** Panels the user hid, by id. */
  hidden?: string[]
  /** Order of the panels stacked in one column, below 1280 px wide; by default the grid's. */
  stacked?: string[]
}

export interface NamedLayoutDto extends LayoutArrangementDto {
  name: string
}

/** GET / PUT /me/layouts/{screen} */
export interface ScreenLayoutDto extends LayoutArrangementDto {
  screen: string
  /** Nothing moves until the user unlocks it. */
  locked?: boolean
  /** Layouts saved under a name, up to 10, to come back to. */
  saved?: NamedLayoutDto[]
}
