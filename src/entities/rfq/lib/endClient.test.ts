import { describe, expect, it } from 'vitest'
import { criteriaLot, endClientOf, fitsLot, lotOf, NO_END_CLIENT } from './endClient'

describe('the lots of the government securities (ROADMAP decision 98)', () => {
  it('takes a BTA by the million and an OTA by ten thousand', () => {
    expect(lotOf('BTA')).toBe(1_000_000)
    expect(lotOf('OTA')).toBe(10_000)
    expect(lotOf(null)).toBe(1_000_000)
    expect(fitsLot(250_010_000, lotOf('OTA'))).toBe(true)
    expect(fitsLot(250_005_000, lotOf('OTA'))).toBe(false)
    expect(fitsLot(250_500_000, lotOf('BTA'))).toBe(false)
    expect(fitsLot(0, lotOf('OTA'))).toBe(false)
  })

  it('puts a request by criteria in BTA lots unless it accepts OTAs alone', () => {
    expect(criteriaLot([])).toBe(1_000_000)
    expect(criteriaLot(['BTA', 'OTA'])).toBe(1_000_000)
    expect(criteriaLot(['OTA'])).toBe(10_000)
  })
})

describe('the end client (ROADMAP decision 100)', () => {
  it('is whole once its three fields are chosen', () => {
    expect(endClientOf(NO_END_CLIENT)).toBeNull()
    expect(endClientOf({ ...NO_END_CLIENT, account: 'own', clientCategory: 'bank' })).toBeNull()
    expect(
      endClientOf({ account: 'thirdParty', clientCategory: 'insurer', clientResidence: 'NR' }),
    ).toEqual({ account: 'thirdParty', category: 'insurer', residence: 'NR' })
  })
})
