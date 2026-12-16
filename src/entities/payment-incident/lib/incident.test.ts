import { describe, expect, it } from 'vitest'
import { natureCounts, NATURE_TONE } from './incident'

describe('payment incidents', () => {
  it('counts the incidents by nature', () => {
    expect(natureCounts([{ nature: 'late' }, { nature: 'unpaid' }, { nature: 'late' }])).toEqual({
      late: 2,
      proRata: 0,
      unpaid: 1,
    })
    expect(natureCounts([])).toEqual({ late: 0, proRata: 0, unpaid: 0 })
  })

  it('shows a loss in red and a delay in amber', () => {
    expect([NATURE_TONE.unpaid, NATURE_TONE.proRata, NATURE_TONE.late]).toEqual([
      'text-down',
      'text-down',
      'text-warning',
    ])
  })
})
