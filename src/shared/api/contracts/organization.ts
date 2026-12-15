import type { IsoDateTime } from './common'
import type { AccountType } from './me'

/** Administrators invite and remove members and manage the organisation's subscription. */
export type OrganizationRole = 'admin' | 'member'

/** GET /organization: 404 for an individual account. */
export interface OrganizationDto {
  id: string
  name: string
  createdAt: IsoDateTime
  memberCount: number
  myRole: OrganizationRole
}

export type MemberStatus = 'active' | 'invited'

/**
 * The roles that complete a member's profile (spec section 12, eighth version; ROADMAP decision
 * 102): the Back Office confirms the agreements, the Middle Office sets the limits; a signatory is
 * a Back Office user. Neither publishes nor answers a request.
 */
export const DESK_ROLES = ['backOffice', 'middleOffice', 'signatory'] as const
export type DeskRole = (typeof DESK_ROLES)[number]

/** GET /organization/members: the members, then the invitations not yet accepted. */
export interface OrganizationMemberDto {
  /** The user's id, or the invitation's while it waits. */
  id: string
  displayName: string | null
  email: string
  accountType: AccountType | null
  role: OrganizationRole
  status: MemberStatus
  /** Joined, or invited, at. */
  since: IsoDateTime
  isSelf: boolean
  /** Empty for an invitation. */
  deskRoles: DeskRole[]
  /** A Trader, a Manager or a CEO, who may hold them. */
  mayHoldDeskRoles: boolean
}

/** POST /organization/members: an invitation sent by e-mail. */
export interface MemberInviteDto {
  email: string
  role: OrganizationRole
}

/** PUT /organization/members/{userId} */
export interface MemberUpdateDto {
  role: OrganizationRole
}

/** PUT /organization/members/{id}/desk-roles: the administrator's three ticks. */
export interface DeskRolesInput {
  backOffice: boolean
  middleOffice: boolean
  signatory: boolean
}

/** A limit's amounts in XAF, null for none, and what today's requests used of them. */
export interface RfqLimitAmountsDto {
  perRequest: number | null
  perDay: number | null
  usedToday: number
}

/** A trader of the organisation and its own limits. */
export interface RfqTraderLimitDto extends RfqLimitAmountsDto {
  traderId: string
  name: string
  accountType: AccountType
}

export type RfqLimitScope = 'organization' | 'trader'
export type RfqLimitKind = 'perRequest' | 'perDay'

/** A request refused for a limit. */
export interface RfqLimitBreachDto {
  id: string
  at: IsoDateTime
  traderId: string
  traderName: string
  scope: RfqLimitScope
  kind: RfqLimitKind
  limit: number
  faceAmount: number
  /** The day's face amounts before it: zero for a limit per request. */
  usedToday: number
}

/**
 * GET /organization/limits (eighth version, ROADMAP decision 103): the organisation's limits and
 * its traders', the breaches of 30 days; its Middle Office sets them, its administrators and its
 * CEO read them.
 */
export interface RfqLimitsDto {
  organization: RfqLimitAmountsDto
  traders: RfqTraderLimitDto[]
  breaches: RfqLimitBreachDto[]
  updatedAt: IsoDateTime | null
  updatedBy: string | null
}

/** PUT /organization/limits: the whole list; a trader left out keeps no limit of its own. */
export interface RfqLimitsInput {
  perRequest: number | null
  perDay: number | null
  traders: { traderId: string; perRequest: number | null; perDay: number | null }[]
}

/**
 * GET /admin/organizations/{id}/aml (spec section 17, ROADMAP decision 113): the AML check of an
 * organisation, null until the Admin records it.
 */
export interface OrganizationAmlDto {
  organizationId: string
  name: string
  licence: string | null
  managers: string | null
  beneficialOwners: string | null
  checkedAt: IsoDateTime | null
  checkedBy: string | null
}

/** PUT /admin/organizations/{id}/aml */
export interface OrganizationAmlInput {
  licence: string | null
  managers: string
  beneficialOwners: string
}
