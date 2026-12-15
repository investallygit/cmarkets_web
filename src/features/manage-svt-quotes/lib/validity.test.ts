import { describe, expect, it } from 'vitest'
import { validityChoices } from './validity'

describe('a quote’s validity', () => {
  it('offers the session’s end first, then each half hour still ahead', () => {
    const end = '2026-12-15T15:00:00.000Z'
    expect(validityChoices(end, Date.parse('2026-12-15T13:20:00Z'))).toEqual([
      end,
      '2026-12-15T14:30:00.000Z',
      '2026-12-15T14:00:00.000Z',
      '2026-12-15T13:30:00.000Z',
    ])
  })
})
