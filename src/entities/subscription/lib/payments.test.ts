import { describe, expect, it } from 'vitest'
import type { PaymentDto, PaymentOptionsDto } from '@/shared/api/contracts'
import { offeredMethods, transferEndKey } from './payments'

const orange = { operator: 'orange' as const, number: '+237699000000', holderName: 'CMarkets SA' }
const options = (overrides: Partial<PaymentOptionsDto> = {}): PaymentOptionsDto => ({
  methods: ['mobileMoney', 'transfer'],
  mobileMoney: 'transfer',
  numbers: [orange],
  transferWindowHours: 23,
  simulated: false,
  bankTransferWindowHours: 168,
  ...overrides,
})

describe('offeredMethods (ROADMAP step 81)', () => {
  it('keeps the methods of the settings, in the order the screen asks', () => {
    expect(
      offeredMethods(options({ methods: ['mobileMoney'] }), ['card', 'mobileMoney', 'transfer']),
    ).toEqual(['mobileMoney'])
    expect(
      offeredMethods(options({ methods: ['card', 'mobileMoney'] }), ['mobileMoney', 'card']),
    ).toEqual(['mobileMoney', 'card'])
  })

  it('offers mobile money and a bank transfer, no card, as the settings do (ROADMAP step 83)', () => {
    expect(offeredMethods(options(), ['mobileMoney', 'transfer', 'card'])).toEqual([
      'mobileMoney',
      'transfer',
    ])
    // The bank transfer needs no number of CMarkets': its account is always shown.
    expect(offeredMethods(options({ numbers: [] }), ['mobileMoney', 'transfer'])).toEqual([
      'transfer',
    ])
  })

  it('leaves mobile money by transfer out until CMarkets has given its number', () => {
    expect(
      offeredMethods(options({ methods: ['card', 'mobileMoney'], numbers: [] }), [
        'card',
        'mobileMoney',
      ]),
    ).toEqual(['card'])
    expect(
      offeredMethods(options({ numbers: [], mobileMoney: 'prompt' }), ['mobileMoney']),
    ).toEqual(['mobileMoney'])
  })
})

describe('transferEndKey', () => {
  const failed = (ended: 'expired' | 'cancelled' | 'replaced' | 'moved' | null): PaymentDto => ({
    id: 'p1',
    purpose: 'subscription',
    publicationId: null,
    planId: 'analysis',
    amount: 53_663,
    currency: 'XAF',
    method: 'mobileMoney',
    status: 'failed',
    createdAt: '2026-12-08T09:00:00Z',
    confirmedAt: null,
    failureReason: 'No mobile money transfer arrived in time.',
    transfer: {
      to: [orange],
      from: '+237 6 77 41 20 18',
      deadline: '2026-12-09T08:00:00Z',
      ended,
      reference: 'CM7K4Q2X',
      simulated: false,
      bank: null,
    },
  })

  it('says why a payment by transfer ended, in the reader’s language', () => {
    expect(transferEndKey(failed('expired'))).toBe('mobileMoney.ended.expired')
    expect(transferEndKey(failed('cancelled'))).toBe('mobileMoney.ended.cancelled')
    expect(transferEndKey(failed('replaced'))).toBe('mobileMoney.ended.replaced')
  })

  it('says a payment waiting for its transfer was cancelled by the move to the balance (ROADMAP step 86)', () => {
    expect(transferEndKey(failed('moved'))).toBe('mobileMoney.ended.moved')
  })

  it('leaves any other failure to the provider’s own words', () => {
    expect(transferEndKey(failed(null))).toBeNull()
    expect(transferEndKey({ ...failed(null), transfer: null })).toBeNull()
  })
})
