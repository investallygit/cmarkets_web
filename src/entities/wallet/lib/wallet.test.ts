import { describe, expect, it } from 'vitest'
import { operatorKey, shortfall } from './wallet'

describe('the balance', () => {
  it('says what it lacks to pay an amount, nothing when it covers it', () => {
    expect(shortfall(50_000, 53_663)).toBe(3_663)
    expect(shortfall(60_000, 53_663)).toBe(0)
    expect(shortfall(0, 15_000)).toBe(15_000)
  })

  it("names the hub's operators, and leaves the others to their label", () => {
    expect(operatorKey('orange_money_cm')).toBe('wallet.operators.orange')
    expect(operatorKey('mtn_momo_cm')).toBe('wallet.operators.mtn')
    expect(operatorKey('wave_sn')).toBeNull()
  })
})
