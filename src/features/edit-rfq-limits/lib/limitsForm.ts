import type { RfqLimitsDto, RfqLimitsInput } from '@/shared/api/contracts'

/** The organisation's row, beside its traders' (by id). */
export const ORGANIZATION = 'organization'

/** A row of the limits as edited: the organisation's or a trader's, null for no limit. */
export interface LimitRow {
  key: string
  perRequest: number | null
  perDay: number | null
}

/** What is wrong with a row, as CMarket.Api's RfqLimit refuses it. */
export type LimitError = 'amount' | 'order'

/** CMarket.Api's ceiling: a request's largest face amount, XAF 10,000 billion. */
const MAX_AMOUNT = 10_000_000_000_000

const isAmount = (value: number | null) =>
  value === null || (value > 0 && value <= MAX_AMOUNT && Number.isInteger(value))

/** A whole amount of francs above zero or none, per request at most per day. */
export function limitError(row: LimitRow): LimitError | null {
  if (!isAmount(row.perRequest) || !isAmount(row.perDay)) return 'amount'
  if (row.perRequest !== null && row.perDay !== null && row.perRequest > row.perDay) return 'order'
  return null
}

/** The rows of the limits read: the organisation's first, then each trader's in its order. */
export function rowsOf(limits: RfqLimitsDto): LimitRow[] {
  return [
    { key: ORGANIZATION, ...amounts(limits.organization) },
    ...limits.traders.map((trader) => ({ key: trader.traderId, ...amounts(trader) })),
  ]
}

const amounts = ({ perRequest, perDay }: { perRequest: number | null; perDay: number | null }) => ({
  perRequest,
  perDay,
})

/** The whole list as PUT /organization/limits takes it: a trader without limits is left out. */
export function inputOf(rows: readonly LimitRow[]): RfqLimitsInput {
  const organization = rows.find((row) => row.key === ORGANIZATION)
  return {
    perRequest: organization?.perRequest ?? null,
    perDay: organization?.perDay ?? null,
    traders: rows
      .filter((row) => row.key !== ORGANIZATION && (row.perRequest !== null || row.perDay !== null))
      .map((row) => ({ traderId: row.key, perRequest: row.perRequest, perDay: row.perDay })),
  }
}

/** Whether the rows differ from those read. */
export function rowsChanged(limits: RfqLimitsDto, rows: readonly LimitRow[]): boolean {
  return JSON.stringify(rowsOf(limits)) !== JSON.stringify(rows)
}
