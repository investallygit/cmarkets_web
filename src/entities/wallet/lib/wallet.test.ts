import { describe, expect, it } from 'vitest'
import { cardTopUpSettled, isTopUpId, operatorKey, shortfall } from './wallet'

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

  it('follows a card top-up until it is credited or ended (ROADMAP step 85)', () => {
    expect(cardTopUpSettled('pending')).toBe(false)
    expect(cardTopUpSettled('paid')).toBe(false)
    expect(cardTopUpSettled(undefined)).toBe(false)
    expect(
      ['credited', 'failed', 'expired'].every((status) => cardTopUpSettled(status as never)),
    ).toBe(true)
  })

  it("reads a card top-up's id as the hub writes it, nothing else", () => {
    expect(isTopUpId('ctu_01jfa7k6j5h4g3')).toBe(true)
    expect(isTopUpId('ctu_dev0123456789ABCDEFGHJK')).toBe(true)
    expect(isTopUpId('ctu_short')).toBe(false)
    expect(isTopUpId('../wallet')).toBe(false)
    expect(isTopUpId(null)).toBe(false)
  })
})
