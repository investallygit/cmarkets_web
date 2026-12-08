import { describe, expect, it } from 'vitest'
import { sessionBars } from './sessionBars'

describe('LIQ value traded per session', () => {
  it('reads XAF in millions and marks the sessions without a trade', () => {
    expect(
      sessionBars([
        { date: '2026-10-29', value: 5_400_000, volume: 103, traded: true },
        { date: '2026-10-30', value: 0, volume: 0, traded: false },
      ]),
    ).toEqual([
      { date: '2026-10-29', value: 5.4, traded: true, dot: null },
      { date: '2026-10-30', value: 0, traded: false, dot: 0 },
    ])
  })
})
