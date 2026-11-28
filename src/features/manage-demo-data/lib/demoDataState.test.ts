import { describe, expect, it } from 'vitest'
import type { DemoDataDto, DemoDataRunDto } from '@/shared/api/contracts'
import { demoDataLine, demoDataOffers } from './demoDataState'

const run = (overrides: Partial<DemoDataRunDto> = {}): DemoDataRunDto => ({
  action: 'remove',
  startedBy: 'admin',
  startedAt: '2026-11-28T10:00:00Z',
  finishedAt: null,
  succeeded: null,
  error: null,
  ...overrides,
})

const status = (overrides: Partial<DemoDataDto> = {}): DemoDataDto => ({
  blocker: null,
  present: true,
  counts: { accounts: 3, securities: 40, news: 30, conversations: 4, publications: 9, requests: 6 },
  keptLogins: ['l.mvogo@cmarket.example'],
  running: null,
  last: null,
  ...overrides,
})

describe('demoDataLine', () => {
  it('says nothing before any action', () => {
    expect(demoDataLine(status())).toBeNull()
  })

  it('shows the action running, from its start', () => {
    expect(demoDataLine(status({ running: run({ action: 'restore' }) }))).toEqual({
      kind: 'running',
      action: 'restore',
      at: '2026-11-28T10:00:00Z',
    })
  })

  it('shows how the last action ended, with its error', () => {
    const finishedAt = '2026-11-28T10:01:00Z'
    expect(demoDataLine(status({ last: run({ finishedAt, succeeded: true }) }))).toEqual({
      kind: 'done',
      action: 'remove',
      at: finishedAt,
    })
    expect(
      demoDataLine(status({ last: run({ finishedAt, succeeded: false, error: 'Timeout' }) })),
    ).toEqual({ kind: 'failed', action: 'remove', at: finishedAt, error: 'Timeout' })
  })
})

describe('demoDataOffers', () => {
  it('offers both while the demo is there, the restore alone once it is gone', () => {
    expect(demoDataOffers(status())).toEqual({ restore: true, remove: true })
    expect(demoDataOffers(status({ present: false }))).toEqual({ restore: true, remove: false })
  })

  it('offers nothing while an action runs or where the server names a blocker', () => {
    expect(demoDataOffers(status({ running: run() }))).toEqual({ restore: false, remove: false })
    expect(demoDataOffers(status({ blocker: 'dataAdminFiles' }))).toEqual({
      restore: false,
      remove: false,
    })
  })
})
