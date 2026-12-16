import { describe, expect, it } from 'vitest'
import { incidentForm, incidentInput } from './incidentForm'

const bond = { id: 'ECMR-6.25-2029', code: 'ECMR 6.25% 2029' }

describe('a payment incident entered in CORR', () => {
  it('asks for the security and the due date', () => {
    const { errors, input } = incidentInput(incidentForm(null))
    expect(errors).toEqual({ security: 'required', dueDate: 'required' })
    expect(input).toBeNull()
  })

  it('sends an unpaid redemption, its share left to the server', () => {
    const form = { ...incidentForm(null), security: bond, kind: 'redemption' as const }
    expect(incidentInput({ ...form, dueDate: '2026-11-01', note: '  Awaited ' }).input).toEqual({
      securityId: 'ECMR-6.25-2029',
      kind: 'redemption',
      dueDate: '2026-11-01',
      paidOn: null,
      paidPct: null,
      note: 'Awaited',
    })
  })

  it('refuses a share beyond 100, a share before a payment, a payment before the due date', () => {
    const form = { ...incidentForm(null), security: bond, dueDate: '2026-11-01' }
    expect(incidentInput({ ...form, paidOn: '2026-11-20', paidPct: 120 }).errors).toEqual({
      paidPct: 'share',
    })
    expect(incidentInput({ ...form, paidPct: 40 }).errors).toEqual({ paidPct: 'share' })
    expect(incidentInput({ ...form, paidOn: '2026-10-30' }).errors).toEqual({ paidOn: 'paidOn' })
    expect(incidentInput({ ...form, paidOn: '2026-11-13', paidPct: 60 }).input?.paidPct).toBe(60)
  })
})
