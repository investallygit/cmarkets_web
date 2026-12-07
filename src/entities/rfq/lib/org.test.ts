import { describe, expect, it } from 'vitest'
import {
  ORG_STATUS_TONES,
  ORG_STATUSES,
  orgCriteriaFromParams,
  orgSortFromParams,
  orgSortParam,
} from './org'

describe('RFQ ORG filters', () => {
  it('opens on the last 30 days to today, "My RFQs only" from the preferences', () => {
    expect(orgCriteriaFromParams(new URLSearchParams(), '2026-12-07', false)).toEqual({
      from: '2026-11-08',
      to: '2026-12-07',
      mine: false,
      trader: undefined,
      status: undefined,
      type: undefined,
      side: undefined,
    })
  })

  it('reads the filters of the address and drops what it does not know', () => {
    const params = new URLSearchParams(
      'from=2026-11-01&to=2026-12-07&trader=u1&status=awaitingSvt&type=criteria&side=sell',
    )
    expect(orgCriteriaFromParams(params, '2026-12-07', true)).toEqual({
      from: '2026-11-01',
      to: '2026-12-07',
      mine: true,
      trader: 'u1',
      status: 'awaitingSvt',
      type: 'criteria',
      side: 'sell',
    })
    const unknown = new URLSearchParams('from=1st&status=done&type=bond&side=both&trader=%20')
    expect(orgCriteriaFromParams(unknown, '2026-12-07', false)).toMatchObject({
      from: '2026-11-08',
      trader: undefined,
      status: undefined,
      type: undefined,
      side: undefined,
    })
  })

  it('keeps a period in order: a first day after the last starts on the last', () => {
    const params = new URLSearchParams('from=2026-12-20&to=2026-12-01')
    expect(orgCriteriaFromParams(params, '2026-12-07', false)).toMatchObject({
      from: '2026-12-01',
      to: '2026-12-01',
    })
  })

  it('sorts the newest first by default, a known column either way otherwise', () => {
    expect(orgSortFromParams(new URLSearchParams())).toEqual({ id: 'createdAt', desc: true })
    expect(orgSortFromParams(new URLSearchParams('sort=-faceAmount'))).toEqual({
      id: 'faceAmount',
      desc: true,
    })
    expect(orgSortFromParams(new URLSearchParams('sort=price'))).toEqual({
      id: 'createdAt',
      desc: true,
    })
    expect(orgSortParam({ id: 'createdAt', desc: true })).toBe('')
    expect(orgSortParam({ id: 'filled', desc: false })).toBe('filled')
    expect(orgSortParam({ id: 'status', desc: true })).toBe('-status')
  })

  it('colours every status', () => {
    expect(Object.keys(ORG_STATUS_TONES).sort()).toEqual([...ORG_STATUSES].sort())
    expect(ORG_STATUS_TONES.concluded).toBe('up')
    expect(ORG_STATUS_TONES.svtRefused).toBe('down')
  })
})
