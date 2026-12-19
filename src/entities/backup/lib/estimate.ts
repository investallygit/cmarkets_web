import type {
  BackupContentDto,
  BackupDto,
  BackupPart,
  BackupPartEstimateDto,
  BackupRunDto,
} from '@/shared/api/contracts'

/** What a choice of parts adds up to: tables, rows, files, the archive's bytes and the seconds. */
export interface Estimate {
  tables: number
  rows: number
  files: number
  bytes: number
  seconds: number
}

const NONE: Estimate = { tables: 0, rows: 0, files: 0, bytes: 0, seconds: 0 }

/** The backup of the parts chosen, from each part's estimate (they add up). */
export function backupEstimate(
  parts: readonly BackupPartEstimateDto[],
  chosen: readonly BackupPart[],
): Estimate {
  return parts
    .filter((part) => chosen.includes(part.part))
    .reduce(
      (sum, part) => ({
        tables: sum.tables + part.tables,
        rows: sum.rows + part.rows,
        files: sum.files + part.files,
        bytes: sum.bytes + part.estimatedBytes,
        seconds: sum.seconds + part.estimatedSeconds,
      }),
      NONE,
    )
}

/**
 * The restore of the parts chosen of a backup: their rows and files written back, and the backup
 * of what they hold now first (`safety`) when the Admin keeps it.
 */
export function restoreEstimate(
  backup: Pick<BackupDto, 'contents'>,
  chosen: readonly BackupPart[],
  safety: Estimate | null,
): Estimate {
  const restored = backup.contents
    .filter((content) => chosen.includes(content.part))
    .reduce<Estimate>(
      (sum, content: BackupContentDto) => ({
        tables: sum.tables + content.tables,
        rows: sum.rows + content.rows,
        files: sum.files + content.files,
        bytes: sum.bytes + content.fileBytes,
        seconds: sum.seconds + content.restoreSeconds,
      }),
      NONE,
    )
  return { ...restored, seconds: restored.seconds + (safety?.seconds ?? 0) }
}

/** A duration as read out: under a minute in seconds (5 at least), then minutes, then hours. */
export type Duration =
  | { unit: 'seconds'; count: number }
  | { unit: 'minutes'; count: number }
  | { unit: 'hours'; count: number }

export function readDuration(seconds: number): Duration {
  if (seconds < 55) return { unit: 'seconds', count: Math.max(5, Math.ceil(seconds / 5) * 5) }
  if (seconds < 90 * 60) return { unit: 'minutes', count: Math.max(1, Math.round(seconds / 60)) }
  return { unit: 'hours', count: Math.round((seconds / 3600) * 10) / 10 }
}

/** The parts a backup holds, in the API's order. */
export function partsOf(backup: Pick<BackupDto, 'contents'>): BackupPart[] {
  return backup.contents.map((content) => content.part)
}

/** How far the operation running is, between 0 and 1, or null before its total is known. */
export function progressOf(run: Pick<BackupRunDto, 'done' | 'total'>): number | null {
  return run.total > 0 ? Math.min(1, run.done / run.total) : null
}

/** A backup the Admin may restore: made, its file still on the server, on this database's engine. */
export function isRestorable(backup: Pick<BackupDto, 'status' | 'blocker'>): boolean {
  return backup.status === 'done' && backup.blocker === null
}

/** A backup whose file waits on the server for its download: made here, not deleted since. */
export function isDownloadable(
  backup: Pick<BackupDto, 'status' | 'origin' | 'removedAt'>,
): boolean {
  return backup.status === 'done' && backup.removedAt === null && backup.origin !== 'uploaded'
}
