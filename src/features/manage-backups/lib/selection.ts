import type { BackupPart, RestoreDto } from '@/shared/api/contracts'
import { BACKUP_PARTS } from '@/shared/api/contracts'

/** The parts chosen, in the API's order, with `part` added or taken away. */
export function togglePart(
  chosen: readonly BackupPart[],
  part: BackupPart,
  on: boolean,
): BackupPart[] {
  const next = new Set(chosen)
  if (on) next.add(part)
  else next.delete(part)
  return BACKUP_PARTS.filter((candidate) => next.has(candidate))
}

/** "Every part": checked when all are, mixed when some are. */
export function allState(
  chosen: readonly BackupPart[],
  offered: readonly BackupPart[],
): 'all' | 'some' | 'none' {
  const count = offered.filter((part) => chosen.includes(part)).length
  if (count === 0) return 'none'
  return count === offered.length ? 'all' : 'some'
}

/**
 * The parts a refused restore asks for: its own, and those that keep both sides of each reference
 * it would break together. Restoring them all again is the Admin's next try.
 */
export function partsToRetry(restore: Pick<RestoreDto, 'parts' | 'problems'>): BackupPart[] {
  const wanted = new Set<BackupPart>([
    ...restore.parts,
    ...restore.problems.map((problem) => problem.part),
  ])
  return BACKUP_PARTS.filter((part) => wanted.has(part))
}

/** The parts of a choice that the backup holds, in the API's order. */
export function offeredParts(
  chosen: readonly BackupPart[],
  held: readonly BackupPart[],
): BackupPart[] {
  return BACKUP_PARTS.filter((part) => chosen.includes(part) && held.includes(part))
}
