import type { RfqMode, RfqOrgCriteria, RfqOrgStatus, RfqSide } from '@/shared/api/contracts'
import { addDays } from '@/shared/lib/isoDate'
import type { BadgeTone } from '@/shared/ui/Badge'

/** Screen 22c's statuses, in the order of their lifecycle. */
export const ORG_STATUSES: readonly RfqOrgStatus[] = [
  'draft',
  'published',
  'inSelection',
  'awaitingSvt',
  'concluded',
  'partial',
  'expired',
  'cancelled',
  'svtRefused',
]

/** A status's colour, as the mockup's list writes it: Concluded green, SVT refused red. */
export const ORG_STATUS_TONES: Readonly<Record<RfqOrgStatus, BadgeTone>> = {
  draft: 'neutral',
  published: 'info',
  inSelection: 'warning',
  awaitingSvt: 'amber',
  concluded: 'up',
  partial: 'info',
  expired: 'neutral',
  cancelled: 'neutral',
  svtRefused: 'down',
}

/** The period RFQ ORG opens on, as the API's default: the last 30 days, today included. */
export const ORG_DEFAULT_DAYS = 30

/** Rows a page of the list holds. */
export const ORG_PAGE_SIZE = 25

/** The columns the list sorts by, as the API names them. */
export type RfqOrgSortKey =
  | 'createdAt'
  | 'number'
  | 'trader'
  | 'faceAmount'
  | 'responses'
  | 'filled'
  | 'averageYield'
  | 'status'

const SORT_KEYS: readonly RfqOrgSortKey[] = [
  'createdAt',
  'number',
  'trader',
  'faceAmount',
  'responses',
  'filled',
  'averageYield',
  'status',
]

export interface RfqOrgSort {
  id: RfqOrgSortKey
  desc: boolean
}

/** "Sort: newest first". */
export const DEFAULT_ORG_SORT: RfqOrgSort = { id: 'createdAt', desc: true }

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function oneOf<T extends string>(value: string | null, values: readonly T[]): T | undefined {
  return values.find((candidate) => candidate === value)
}

/**
 * The filters the address holds (`?from=2026-11-01&to=2026-12-07&status=concluded`), the period the
 * last 30 days to `today` by default; "My RFQs only" comes from the user's preferences (`mine`),
 * which the server keeps. Unknown values are dropped.
 */
export function orgCriteriaFromParams(
  params: URLSearchParams,
  today: string,
  mine: boolean,
): RfqOrgCriteria & { from: string; to: string } {
  const date = (key: string) => {
    const value = params.get(key)
    return value && ISO_DATE.test(value) ? value : undefined
  }
  const to = date('to') ?? today
  const from = date('from') ?? addDays(to, 1 - ORG_DEFAULT_DAYS)
  return {
    from: from <= to ? from : to,
    to,
    mine,
    trader: params.get('trader')?.trim() || undefined,
    status: oneOf(params.get('status'), ORG_STATUSES),
    type: oneOf<RfqMode>(params.get('type'), ['security', 'criteria']),
    side: oneOf<RfqSide>(params.get('side'), ['buy', 'sell']),
  }
}

/** The list's order from the address (`?sort=-faceAmount`), the newest first by default. */
export function orgSortFromParams(params: URLSearchParams): RfqOrgSort {
  const value = params.get('sort') ?? ''
  const id = oneOf(value.replace(/^-/, ''), SORT_KEYS)
  return id ? { id, desc: value.startsWith('-') } : DEFAULT_ORG_SORT
}

/** The order as the API and the address write it; none for the default. */
export function orgSortParam(sort: RfqOrgSort): string {
  if (sort.id === DEFAULT_ORG_SORT.id && sort.desc === DEFAULT_ORG_SORT.desc) return ''
  return `${sort.desc ? '-' : ''}${sort.id}`
}
