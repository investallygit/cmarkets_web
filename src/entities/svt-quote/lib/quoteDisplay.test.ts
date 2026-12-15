import { describe, expect, it } from 'vitest'
import { securitiesOf, settlementOf, sideOf, spreadUnit } from './quoteDisplay'

describe('the quotes of screen 45', () => {
  const quote = { bid: 101.25, bidSize: 500_000_000, ask: 101.55, askSize: 300_000_000 }

  it('writes the spread in basis points for a BTA and in cents for an OTA', () => {
    expect(spreadUnit('BTA')).toBe('bp')
    expect(spreadUnit('OTA')).toBe('c')
  })

  it('gives a buyer the offer and a seller the bid', () => {
    expect(sideOf(quote, 'buy')).toEqual({ value: 101.55, size: 300_000_000 })
    expect(sideOf(quote, 'sell')).toEqual({ value: 101.25, size: 500_000_000 })
  })

  it('settles the dirty price on the face amount, as the mockup does', () => {
    const { dirty, amount } = settlementOf(101.55, 0.5993, 300_000_000)
    expect(dirty).toBeCloseTo(102.1493, 6)
    expect(amount).toBe(306_447_900)
    expect(securitiesOf(300_000_000)).toBe(30_000)
  })
})
