import { describe, expect, it } from 'vitest'
import type { ImportType } from '@/shared/api/contracts'
import { IMPORT_NEEDS, IMPORT_STEPS, RULED_IMPORT_TYPES } from './importOrder'
import { IMPORT_TYPES } from './importTypes'

const ORDER: readonly ImportType[] = IMPORT_STEPS.flatMap((step) => step.types)

describe('the order of the uploads (ROADMAP decision 121)', () => {
  it('places every file the Data admin uploads in one step', () => {
    expect([...ORDER].sort()).toEqual([...IMPORT_TYPES].sort())
  })

  it('starts with the calendar and the listed securities, then the indices, then the prices', () => {
    expect(IMPORT_STEPS.map((step) => step.id)).toEqual([
      'reference',
      'indices',
      'prices',
      'details',
      'anyTime',
    ])
    expect(IMPORT_STEPS[0].types).toEqual([
      'session-calendar',
      'securities',
      'bond-master',
      'etf-profiles',
    ])
  })

  it('puts each file after one file of each group it waits for', () => {
    for (const [type, needs] of Object.entries(IMPORT_NEEDS)) {
      for (const choices of needs) {
        const first = Math.min(...choices.map((choice) => ORDER.indexOf(choice)))
        expect(first, `${choices.join(' or ')} before ${type}`).toBeGreaterThanOrEqual(0)
        expect(first, `${choices.join(' or ')} before ${type}`).toBeLessThan(
          ORDER.indexOf(type as ImportType),
        )
      }
    }
  })

  it('makes the files naming a security wait for the Securities file', () => {
    expect(IMPORT_NEEDS['daily-prices']).toEqual([['securities', 'bond-master']])
    expect(IMPORT_NEEDS['index-constituents']).toEqual([
      ['index-list'],
      ['securities', 'bond-master'],
    ])
    expect(IMPORT_NEEDS.securities).toBeUndefined()
  })

  it('puts the levels of past sessions before those of a session, after the index list (ROADMAP decision 125)', () => {
    expect(IMPORT_STEPS[2].types).toEqual([
      'history',
      'daily-prices',
      'index-history',
      'indices',
      'etf-nav',
    ])
    expect(IMPORT_NEEDS['index-history']).toEqual([['index-list']])
  })

  it('spells out the rules of the first three steps', () => {
    expect(RULED_IMPORT_TYPES).toHaveLength(11)
    expect(RULED_IMPORT_TYPES).toContain('index-list')
    expect(RULED_IMPORT_TYPES).toContain('index-history')
    expect(RULED_IMPORT_TYPES).not.toContain('auctions')
  })
})
