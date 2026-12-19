/**
 * ADMCFG's backups of the data and their restores (ROADMAP decision 124, CMarket.Api's phase 84,
 * ADR-111): GET /admin/backups, POST /admin/backups, POST /admin/backups/{id}/restore,
 * DELETE /admin/backups/{id}, GET /admin/backups/{id}/file, and the upload in parts of a backup
 * downloaded before (POST /admin/backups/uploads, PUT /admin/backups/uploads/{id}?offset=,
 * POST /admin/backups/uploads/{id}/finish).
 */

/** The parts of the data, in the order the API lists them; every table is in one part. */
export const BACKUP_PARTS = [
  'accounts',
  'settings',
  'billing',
  'workspace',
  'directory',
  'research',
  'news',
  'reference',
  'market',
  'fundamentals',
  'imports',
  'rfq',
  'audit',
  'files',
] as const

export type BackupPart = (typeof BACKUP_PARTS)[number]

/** Made on ADMCFG, made by a restore before it changed anything, or a file uploaded. */
export type BackupOrigin = 'manual' | 'beforeRestore' | 'uploaded'

export type BackupStatus = 'running' | 'done' | 'failed'

/** A part now: its tables, rows (or files) and data, and the estimate of its backup. */
export interface BackupPartEstimateDto {
  part: BackupPart
  tables: number
  rows: number
  files: number
  dataBytes: number
  /** The archive's bytes this part adds. */
  estimatedBytes: number
  estimatedSeconds: number
}

/**
 * How the estimates are made: "lastBackup" learns from the last backup made on this server (its
 * end in `since`), "default" uses a first measure's figures before any.
 */
export interface BackupBasisDto {
  source: 'lastBackup' | 'default'
  since: string | null
  rowsPerSecond: number
  restoreRowsPerSecond: number
  bytesPerDataByte: number
}

/** A part of a backup, and how long its restore should take. */
export interface BackupContentDto {
  part: BackupPart
  tables: number
  rows: number
  files: number
  fileBytes: number
  restoreSeconds: number
}

/**
 * Why this database cannot restore a backup: "provider", it was made on another database engine.
 */
export type BackupBlocker = 'provider' | 'removed'

/**
 * Why a backup's file left the server (ROADMAP step 111, decision 126): downloaded, kept a day
 * without a download, an uploaded one restored, made before a restore that changed nothing, or
 * deleted by an Admin.
 */
export type BackupRemoval = 'downloaded' | 'expired' | 'restored' | 'unused' | 'deleted'

export interface BackupDto {
  id: string
  origin: BackupOrigin
  status: BackupStatus
  note: string | null
  /** Who made or uploaded it. */
  by: string
  startedAt: string
  finishedAt: string | null
  /** When its data was copied (an uploaded one's own date). */
  madeAt: string
  contents: BackupContentDto[]
  rows: number
  /** The archive's size, once made. */
  bytes: number | null
  seconds: number | null
  fileName: string
  /** Made on the database's current version: false warns that a restore may lack later columns. */
  sameVersion: boolean
  blocker: BackupBlocker | null
  error: string | null
  /** Until when its file waits on the server for its download (or, uploaded, its restore). */
  keptUntil: string | null
  /** When its file left the server, and why; the record stays. */
  removedAt: string | null
  removal: BackupRemoval | null
}

/**
 * A reference a restore would break: `rows` rows of `table` point to rows of `references` that
 * would not exist; restoring `part` too keeps both sides together.
 */
export interface RestoreProblemDto {
  table: string
  references: string
  rows: number
  part: BackupPart
}

export interface RestoreDto {
  id: string
  backupId: string
  backupFileName: string
  backupMadeAt: string
  status: BackupStatus
  parts: BackupPart[]
  by: string
  startedAt: string
  finishedAt: string | null
  /** The backup made before it, which undoes it; null when the Admin chose none. */
  safetyBackupId: string | null
  rows: number
  filesWritten: number
  /** Links to rows that no longer exist, emptied as their deletion would. */
  referencesCleared: number
  /** When it failed without changing anything: the references it would break. */
  problems: RestoreProblemDto[]
  error: string | null
}

/** The step of the operation running, its table, and how far it is (rows, or files). */
export type BackupRunKind = 'backup' | 'restore' | 'safetyBackup'

export type BackupRunStep = 'tables' | 'files' | 'deleting' | 'writing' | 'checking' | 'saving'

export interface BackupRunDto {
  kind: BackupRunKind
  id: string
  startedAt: string
  step: BackupRunStep
  table: string | null
  done: number
  total: number
}

/** GET /admin/backups; POST /admin/backups and POST /admin/backups/{id}/restore answer it (202). */
export interface BackupsDto {
  parts: BackupPartEstimateDto[]
  basis: BackupBasisDto
  /** Space left on the server, null when it cannot tell. */
  freeBytes: number | null
  running: BackupRunDto | null
  /** Newest first. */
  backups: BackupDto[]
  /** The last restores, newest first. */
  restores: RestoreDto[]
}

export interface StartBackupInput {
  parts: BackupPart[]
  note?: string | null
}

export interface StartRestoreInput {
  parts: BackupPart[]
  /** Backs up what the parts hold now first, so that the restore can be undone (true unless false). */
  backupFirst: boolean
}

/** An upload in parts of a backup file: the bytes received of its size, the largest part a request carries. */
export interface BackupUploadDto {
  id: string
  fileName: string
  size: number
  received: number
  chunkBytes: number
}
