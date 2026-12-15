import { describe, expect, it } from 'vitest'
import type { RfqLimitsDto } from '@/shared/api/contracts'
import { inputOf, limitError, ORGANIZATION, rowsChanged, rowsOf } from './limitsForm'

const limits: RfqLimitsDto = {
  organization: { perRequest: 5_000_000_000, perDay: 25_000_000_000, usedToday: 0 },
  traders: [
    {
      traderId: 'abena',
      name: 'C. Abena',
      accountType: 'manager',
      perRequest: null,
      perDay: 3_000_000_000,
      usedToday: 400_000_000,
    },
    {
      traderId: 'owona',
      name: 'P. Owona',
      accountType: 'manager',
      perRequest: null,
      perDay: null,
      usedToday: 0,
    },
  ],
  breaches: [],
  updatedAt: null,
  updatedBy: null,
}

describe('the Middle Office limits form', () => {
  it('reads the organisation first, then each trader', () => {
    expect(rowsOf(limits).map((row) => row.key)).toEqual([ORGANIZATION, 'abena', 'owona'])
    expect(rowsChanged(limits, rowsOf(limits))).toBe(false)
  })

  it('sends the whole list, leaving out a trader without limits', () => {
    const rows = rowsOf(limits).map((row) =>
      row.key === 'owona' ? { ...row, perRequest: 1_000_000_000 } : row,
    )
    expect(rowsChanged(limits, rows)).toBe(true)
    expect(inputOf(rows)).toEqual({
      perRequest: 5_000_000_000,
      perDay: 25_000_000_000,
      traders: [
        { traderId: 'abena', perRequest: null, perDay: 3_000_000_000 },
        { traderId: 'owona', perRequest: 1_000_000_000, perDay: null },
      ],
    })
  })

  it('refuses a limit that is not a whole amount above zero, or per request above per day', () => {
    expect(limitError({ key: 'a', perRequest: null, perDay: null })).toBeNull()
    expect(limitError({ key: 'a', perRequest: 0, perDay: null })).toBe('amount')
    expect(limitError({ key: 'a', perRequest: 1.5, perDay: null })).toBe('amount')
    expect(limitError({ key: 'a', perRequest: 2, perDay: 1 })).toBe('order')
    expect(limitError({ key: 'a', perRequest: 1, perDay: 1 })).toBeNull()
  })
})
