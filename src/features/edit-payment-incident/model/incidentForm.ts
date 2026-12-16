import type {
  PaymentIncidentDto,
  PaymentIncidentInput,
  PaymentIncidentKind,
} from '@/shared/api/contracts'

/** The payments a Treasury may fail, in the order CORR offers them. */
export const INCIDENT_KINDS: readonly PaymentIncidentKind[] = ['coupon', 'redemption']

/** The form of a payment incident: what CORR types (ROADMAP decision 112). */
export interface IncidentForm {
  security: { id: string; code: string } | null
  kind: PaymentIncidentKind
  dueDate: string | null
  /** Null while unpaid. */
  paidOn: string | null
  /** Null: 100% once paid, 0 while unpaid. */
  paidPct: number | null
  note: string
}

export type IncidentError = 'required' | 'share' | 'paidOn'

export function incidentForm(incident: PaymentIncidentDto | null): IncidentForm {
  return incident
    ? {
        security: { id: incident.securityId, code: incident.securityCode },
        kind: incident.kind,
        dueDate: incident.dueDate,
        paidOn: incident.paidOn,
        paidPct: incident.paidPct,
        note: incident.note ?? '',
      }
    : { security: null, kind: 'coupon', dueDate: null, paidOn: null, paidPct: null, note: '' }
}

/**
 * What the form gets wrong, and the body of POST or PUT /data/payment-incidents once nothing:
 * a security and a due date; a share from 0 to 100, none before a payment; a payment on or after
 * its due date (the server checks the rest, as the PAYMENT_INCIDENTS file).
 */
export function incidentInput(form: IncidentForm): {
  errors: Partial<Record<keyof IncidentForm, IncidentError>>
  input: PaymentIncidentInput | null
} {
  const errors: Partial<Record<keyof IncidentForm, IncidentError>> = {}
  if (!form.security) errors.security = 'required'
  if (!form.dueDate) errors.dueDate = 'required'
  if (form.paidPct !== null && (form.paidPct < 0 || form.paidPct > 100)) errors.paidPct = 'share'
  else if (form.paidOn === null && form.paidPct !== null && form.paidPct > 0)
    errors.paidPct = 'share'
  if (form.paidOn && form.dueDate && form.paidOn < form.dueDate) errors.paidOn = 'paidOn'
  if (Object.keys(errors).length > 0 || !form.security || !form.dueDate)
    return { errors, input: null }
  return {
    errors,
    input: {
      securityId: form.security.id,
      kind: form.kind,
      dueDate: form.dueDate,
      paidOn: form.paidOn,
      paidPct: form.paidPct,
      note: form.note.trim() || null,
    },
  }
}
