import { describe, expect, it } from 'vitest'
import type { RfqDraftDto, RfqSetupDto } from '@/shared/api/contracts'
import { draftInputOf, entryFilled, entryOfDraft, newEntry } from './entry'

const setup: RfqSetupDto = {
  securities: [
    {
      id: 'BTA-CM-26W',
      code: 'BTA CMR 26 wks',
      name: 'BTA Cameroon 26 weeks',
      instrument: 'BTA',
      country: 'CM',
      maturityDate: '2027-04-30',
      couponPct: 0,
      isin: null,
      quoteTypes: ['rate'],
      ciu: 'CM-B-270430',
      lot: 1_000_000,
    },
    {
      id: 'OTA-CM-3Y',
      code: 'OTA CMR 3 yr 2029',
      name: 'OTA Cameroon 3 years',
      instrument: 'OTA',
      country: 'CM',
      maturityDate: '2029-10-28',
      couponPct: 6,
      isin: null,
      quoteTypes: ['price', 'yield'],
      ciu: 'CM-O-291028',
      lot: 10_000,
    },
  ],
  settlementDates: ['2026-12-08', '2026-12-09'],
  minimumTradingAmount: 10_000_000,
  svts: [{ id: 'svt-d', name: 'Bank D' }],
  canTrade: true,
  closedReason: null,
}

const draft: RfqDraftDto = {
  id: 'draft-1',
  mode: 'security',
  securityId: 'OTA-CM-3Y',
  side: 'sell',
  faceAmount: 500_000_000,
  quoteType: 'yield',
  settlementDate: '2026-12-09',
  durationSeconds: 600,
  svtId: 'svt-d',
  anonymous: false,
  minYield: null,
  maxMaturityYears: null,
  countries: [],
  securityTypes: [],
  minResponderCompletion: 80,
  excludeNewcomers: true,
  entryStartedAt: '2026-12-07T09:20:05Z',
  updatedAt: '2026-12-07T09:21:00Z',
  expiresAt: '2026-12-08T09:21:00Z',
  version: 2,
  account: 'thirdParty',
  clientCategory: 'insurer',
  clientResidence: 'NR',
}

describe('newEntry', () => {
  it('starts on the security asked for, a purchase quoted as its kind first is, T+2, 5 minutes', () => {
    expect(newEntry(setup, 'OTA-CM-3Y')).toMatchObject({
      mode: 'security',
      securityId: 'OTA-CM-3Y',
      side: 'buy',
      faceAmount: null,
      quoteType: 'price',
      // T+2, the value date by default (eighth version): the second date offered.
      settlementDate: '2026-12-09',
      duration: 5,
      svtId: 'svt-d',
      anonymous: true,
      account: '',
      clientCategory: '',
      clientResidence: '',
    })
    expect(newEntry({ ...setup, settlementDates: ['2026-12-08'] }).settlementDate).toBe(
      '2026-12-08',
    )
    expect(newEntry(setup).securityId).toBe('BTA-CM-26W')
    expect(newEntry({ ...setup, svts: [] }).svtId).toBe('')
  })
})

describe('entryOfDraft', () => {
  it('gives the draft back as the form holds it', () => {
    expect(entryOfDraft(draft, setup)).toMatchObject({
      securityId: 'OTA-CM-3Y',
      side: 'sell',
      faceAmount: 500_000_000,
      quoteType: 'yield',
      settlementDate: '2026-12-09',
      duration: 10,
      anonymous: false,
      minCompletion: 80,
      excludeNewcomers: true,
      account: 'thirdParty',
      clientCategory: 'insurer',
      clientResidence: 'NR',
    })
  })

  it('puts back what the setup no longer offers', () => {
    const stale = {
      ...draft,
      securityId: 'OTA-GA-5Y',
      quoteType: 'yield' as const,
      settlementDate: '2026-12-01',
      durationSeconds: 420,
      svtId: 'svt-gone',
    }
    expect(entryOfDraft(stale, setup)).toMatchObject({
      securityId: 'BTA-CM-26W',
      quoteType: 'rate',
      settlementDate: '2026-12-09',
      duration: 5,
      svtId: 'svt-d',
    })
  })
})

describe('draftInputOf', () => {
  it('keeps what was entered and the entry start', () => {
    const entry = {
      ...newEntry(setup, 'OTA-CM-3Y'),
      faceAmount: 500_000_000,
      minCompletion: 90,
      account: 'own' as const,
      clientCategory: 'bank' as const,
      clientResidence: 'CM',
    }
    expect(draftInputOf(entry, new Date('2026-12-07T09:20:05Z'))).toEqual({
      mode: 'security',
      securityId: 'OTA-CM-3Y',
      side: 'buy',
      faceAmount: 500_000_000,
      quoteType: 'price',
      settlementDate: '2026-12-09',
      durationSeconds: 300,
      svtId: 'svt-d',
      anonymous: true,
      minYield: null,
      maxMaturityYears: null,
      countries: [],
      securityTypes: [],
      minResponderCompletion: 90,
      excludeNewcomers: false,
      account: 'own',
      clientCategory: 'bank',
      clientResidence: 'CM',
      entryStartedAt: '2026-12-07T09:20:05.000Z',
    })
  })

  it('leaves out a value no request could take, so that the draft is kept', () => {
    const entry = {
      ...newEntry(setup),
      faceAmount: 12.5,
      minCompletion: 150,
      criteria: { minYield: 120, maxMaturityYears: 0.1, countries: ['CM'], securityTypes: [] },
    }
    expect(draftInputOf(entry, null)).toMatchObject({
      faceAmount: null,
      minResponderCompletion: null,
      minYield: null,
      maxMaturityYears: null,
      countries: ['CM'],
    })
    expect(draftInputOf(entry, null)).not.toHaveProperty('entryStartedAt')
  })

  it('makes a request by criteria a purchase in yield', () => {
    const entry = { ...newEntry(setup), mode: 'criteria' as const, side: 'sell' as const }
    expect(draftInputOf(entry, null)).toMatchObject({ side: 'buy', quoteType: 'yield' })
  })
})

describe('entryFilled', () => {
  it('counts the twelve fields of a request for a security, the end client among them', () => {
    const entry = newEntry(setup, 'OTA-CM-3Y')
    expect(entryFilled(entry)).toEqual({ filled: 8, total: 12 })
    expect(entryFilled({ ...entry, svtId: '' })).toEqual({ filled: 7, total: 12 })
    const whole = {
      ...entry,
      faceAmount: 300_000_000,
      account: 'own' as const,
      clientCategory: 'bank' as const,
      clientResidence: 'CM',
    }
    expect(entryFilled(whole)).toEqual({ filled: 12, total: 12 })
  })

  it('counts a criterion once it imposes something', () => {
    const entry = { ...newEntry(setup), mode: 'criteria' as const, faceAmount: 300_000_000 }
    expect(entryFilled(entry)).toEqual({ filled: 6, total: 13 })
    expect(
      entryFilled({ ...entry, criteria: { ...entry.criteria, minYield: 6, countries: ['CM'] } }),
    ).toEqual({ filled: 8, total: 13 })
  })
})
