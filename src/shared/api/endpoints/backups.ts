import type {
  BackupDto,
  BackupsDto,
  BackupUploadDto,
  StartBackupInput,
  StartRestoreInput,
} from '../contracts'
import { answer, route, send, sendBlob, sendBytes } from './define'

/**
 * ADMCFG's backups (CMarket.Api/Controllers/Admin/AdminBackupsController, ROADMAP steps 109 and
 * 111): the parts with the estimate of their backup, a backup, a restore, an archive downloaded
 * then deleted from the server, deleted, or uploaded in parts.
 */
export const adminBackupRoutes = {
  backups: route('GET', '/admin/backups', answer<BackupsDto>()),
  startBackup: route('POST', '/admin/backups', answer<BackupsDto>()),
  restoreBackup: route('POST', '/admin/backups/{id}/restore', answer<BackupsDto>()),
  deleteBackup: route('DELETE', '/admin/backups/{id}'),
  backupFile: route('GET', '/admin/backups/{id}/file', answer<Blob>()),
  backupDownloaded: route('POST', '/admin/backups/{id}/downloaded'),
  startBackupUpload: route('POST', '/admin/backups/uploads', answer<BackupUploadDto>()),
  appendBackupUpload: route('PUT', '/admin/backups/uploads/{id}', answer<BackupUploadDto>()),
  finishBackupUpload: route('POST', '/admin/backups/uploads/{id}/finish', answer<BackupDto>()),
} as const

export const backupsApi = {
  /** The parts with their estimates, the operation running, the backups, the last restores. */
  backups: (signal?: AbortSignal) => send(adminBackupRoutes.backups, { signal }),
  /** Starts a backup; it is made on the server after the answer (202), `backups` follows it. */
  startBackup: (input: StartBackupInput) => send(adminBackupRoutes.startBackup, { body: input }),
  /** Starts a restore of parts of a backup (202), after a backup of what they hold now if asked. */
  restore: (id: string, input: StartRestoreInput) =>
    send(adminBackupRoutes.restoreBackup, { params: { id }, body: input }),
  deleteBackup: (id: string) => send(adminBackupRoutes.deleteBackup, { params: { id } }),
  /** The archive, a zip; each download is written to the audit log. */
  file: (id: string) => sendBlob(adminBackupRoutes.backupFile, { params: { id } }),
  /** The browser holds the whole archive: the server deletes its copy (an uploaded one stays). */
  downloaded: (id: string) => send(adminBackupRoutes.backupDownloaded, { params: { id } }),
  startUpload: (fileName: string, size: number) =>
    send(adminBackupRoutes.startBackupUpload, { body: { fileName, size } }),
  /** A part of the file at `offset`, the bytes the server received before it. */
  appendUpload: (id: string, offset: number, bytes: Blob, signal?: AbortSignal) =>
    sendBytes(adminBackupRoutes.appendBackupUpload, bytes, {
      params: { id },
      query: { offset },
      signal,
    }),
  /** The file received whole, read and listed as an uploaded backup. */
  finishUpload: (id: string) => send(adminBackupRoutes.finishBackupUpload, { params: { id } }),
}
