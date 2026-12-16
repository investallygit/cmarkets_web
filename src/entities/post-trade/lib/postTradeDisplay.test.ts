import { describe, expect, it } from 'vitest'
import type { PostTradeDetailsDto, PostTradePartyDto } from '@/shared/api/contracts'
import {
  confirmationTone,
  crctTone,
  matchingOf,
  partiesOf,
  POST_TRADE_STAGES,
  settlementOf,
  stageTone,
} from './postTradeDisplay'

const party = (side: 'buyer' | 'seller'): PostTradePartyDto => ({
  party: side,
  organization: side === 'buyer' ? 'Bank C' : 'Asset manager A',
  trader: '',
  frontConfirmedAt: '2026-12-16T09:00:00Z',
  backOffice: 'pending',
  signatures: 0,
  required: 1,
  backOfficeAt: null,
  reason: null,
  decisions: [],
})

describe('postTradeDisplay', () => {
  it('lists every stage once, in the order an agreement goes through them', () => {
    expect(new Set(POST_TRADE_STAGES).size).toBe(10)
    expect(POST_TRADE_STAGES[0]).toBe('awaitingConfirmation')
    expect(POST_TRADE_STAGES.indexOf('settled')).toBeGreaterThan(
      POST_TRADE_STAGES.indexOf('matched'),
    )
  })

  it('colours a settlement up, a refusal or a fail down, the work to do amber', () => {
    expect(stageTone('settled')).toBe('text-up')
    expect(
      ['fail', 'unmatched', 'crctRejected', 'backOfficeRejected'].map((stage) =>
        stageTone(stage as never),
      ),
    ).toEqual(Array(4).fill('text-down'))
    expect(stageTone('awaitingConfirmation')).toBe('text-accent-amber')
    expect(stageTone('cancelled')).toBe('text-secondary')
    expect([
      confirmationTone('confirmed'),
      confirmationTone('rejected'),
      confirmationTone('pending'),
    ]).toEqual(['text-up', 'text-down', 'text-accent-amber'])
    expect([crctTone(null), crctTone('matched'), crctTone('fail')]).toEqual([
      'text-secondary',
      'text-info',
      'text-down',
    ])
  })

  it('splits a CRCT status between the matching and the settlement columns', () => {
    expect(
      [null, 'issued', 'matched', 'unmatched', 'settled', 'fail'].map((status) =>
        matchingOf(status as never),
      ),
    ).toEqual([null, null, 'matched', 'unmatched', 'matched', 'matched'])
    expect(
      [null, 'matched', 'settled', 'fail'].map((status) => settlementOf(status as never)),
    ).toEqual([null, null, 'settled', 'fail'])
  })

  it('reads the reader own party and the counterparty from the detail', () => {
    const details = {
      party: 'seller',
      buyer: party('buyer'),
      seller: party('seller'),
    } as PostTradeDetailsDto
    expect(partiesOf(details).own.organization).toBe('Asset manager A')
    expect(partiesOf(details).other.organization).toBe('Bank C')
  })
})
