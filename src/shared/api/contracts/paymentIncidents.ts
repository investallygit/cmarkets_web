import type { IsoDate, IsoDateTime } from './common'

/** What a Treasury failed to pay on its day. */
export type PaymentIncidentKind = 'coupon' | 'redemption'

/** Paid in full but late, paid in part (pro rata to the funds available), or not paid yet. */
export type PaymentIncidentNature = 'late' | 'proRata' | 'unpaid'

/**
 * A Treasury's payment incident (Instruction 01/CRCT/2021, art. 10; ROADMAP decision 112): a
 * coupon or a redemption of a state's security paid late, pro rata, or not yet. DEBT's payment
 * history, the bond profile, CAL and CORR show them. GET /debt/{country}/incidents,
 * /bonds/{id}/incidents, /data/payment-incidents.
 */
export interface PaymentIncidentDto {
  id: string
  securityId: string
  securityCode: string
  /** The state's three-letter code (CMR, GAB…). */
  country: string
  kind: PaymentIncidentKind
  dueDate: IsoDate
  /** The actual payment date; null while unpaid. */
  paidOn: IsoDate | null
  /** The share of the amount due paid: 100 for a late payment in full, 0 while unpaid. */
  paidPct: number
  nature: PaymentIncidentNature
  /** From the due date to the payment, or to today while unpaid. */
  daysLate: number
  note: string | null
  /** A PAYMENT_INCIDENTS file's, or entered by hand in CORR. */
  source: 'file' | 'entry'
  updatedAt: IsoDateTime
}

/** GET /debt/{country}/incidents: the state's payment history, or the zone's, the latest due first. */
export interface DebtIncidentsDto {
  country: string
  asOf: IsoDate
  items: PaymentIncidentDto[]
}

/** POST /data/payment-incidents, PUT /data/payment-incidents/{id}: what CORR enters. */
export interface PaymentIncidentInput {
  /** A bond of the master, by its id or code. */
  securityId: string
  kind: PaymentIncidentKind
  dueDate: IsoDate
  /** Null while unpaid. */
  paidOn: IsoDate | null
  /** Left empty: 100 for a payment made, 0 while unpaid. */
  paidPct: number | null
  note: string | null
}
