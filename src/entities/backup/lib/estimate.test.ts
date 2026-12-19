import { describe, expect, it } from 'vitest'
import type { BackupPartEstimateDto } from '@/shared/api/contracts'
import {
  backupEstimate,
  isDownloadable,
  isRestorable,
  progressOf,
  readDuration,
  restoreEstimate,
} from './estimate'

const part = (
  name: BackupPartEstimateDto['part'],
  rows: number,
  bytes: number,
  seconds: number,
): BackupPartEstimateDto => ({
  part: name,
  tables: 2,
  rows,
  files: name === 'files' ? 4 : 0,
  dataBytes: bytes * 4,
  estimatedBytes: bytes,
  estimatedSeconds: seconds,
})

describe('the estimates', () => {
  const parts = [
    part('accounts', 2_000, 400_000, 1.5),
    part('market', 300_000, 9_000_000, 30),
    part('files', 0, 50_000_000, 2),
  ]

  it('adds up the parts chosen', () => {
    expect(backupEstimate(parts, ['accounts', 'files'])).toEqual({
      tables: 4,
      rows: 2_000,
      files: 4,
      bytes: 50_400_000,
      seconds: 3.5,
    })
    expect(backupEstimate(parts, [])).toEqual({
      tables: 0,
      rows: 0,
      files: 0,
      bytes: 0,
      seconds: 0,
    })
  })

  it('adds the backup made first to the restore', () => {
    const backup = {
      contents: [
        {
          part: 'accounts' as const,
          tables: 4,
          rows: 2_000,
          files: 0,
          fileBytes: 0,
          restoreSeconds: 2,
        },
        {
          part: 'market' as const,
          tables: 30,
          rows: 300_000,
          files: 0,
          fileBytes: 0,
          restoreSeconds: 40,
        },
      ],
    }
    expect(restoreEstimate(backup, ['market'], null).seconds).toBe(40)
    const safety = backupEstimate(parts, ['market'])
    expect(restoreEstimate(backup, ['market'], safety)).toEqual({
      tables: 30,
      rows: 300_000,
      files: 0,
      bytes: 0,
      seconds: 70,
    })
  })

  it('reads a duration out in seconds, minutes or hours', () => {
    expect(readDuration(0.2)).toEqual({ unit: 'seconds', count: 5 })
    expect(readDuration(12)).toEqual({ unit: 'seconds', count: 15 })
    expect(readDuration(80)).toEqual({ unit: 'minutes', count: 1 })
    expect(readDuration(20 * 60)).toEqual({ unit: 'minutes', count: 20 })
    expect(readDuration(3 * 3600 + 900)).toEqual({ unit: 'hours', count: 3.3 })
  })

  it('says how far an operation is once its total is known', () => {
    expect(progressOf({ done: 0, total: 0 })).toBeNull()
    expect(progressOf({ done: 50, total: 200 })).toBe(0.25)
    expect(progressOf({ done: 300, total: 200 })).toBe(1)
  })
})

describe('where a backup stands (ROADMAP step 111)', () => {
  const made = {
    status: 'done',
    origin: 'manual',
    removedAt: null,
    blocker: null,
  } as const

  it('downloads a backup made here while its file waits on the server', () => {
    expect(isDownloadable(made)).toBe(true)
    expect(isDownloadable({ ...made, origin: 'beforeRestore' })).toBe(true)
    expect(isDownloadable({ ...made, status: 'running' })).toBe(false)
    expect(isDownloadable({ ...made, removedAt: '2026-12-19T19:00:00Z' })).toBe(false)
  })

  it('never downloads back a file the Admin uploaded, which waits for its restore', () => {
    expect(isDownloadable({ ...made, origin: 'uploaded' })).toBe(false)
    expect(isRestorable({ status: 'done', blocker: null })).toBe(true)
  })

  it('restores nothing whose file left the server', () => {
    expect(isRestorable({ status: 'done', blocker: null })).toBe(true)
    expect(isRestorable({ status: 'done', blocker: 'removed' })).toBe(false)
    expect(isRestorable({ status: 'done', blocker: 'provider' })).toBe(false)
  })
})
