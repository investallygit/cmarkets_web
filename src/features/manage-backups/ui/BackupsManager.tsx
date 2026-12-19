import { useQueryClient } from '@tanstack/react-query'
import { ArchiveRestore, DatabaseBackup, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  isRestorable,
  useDeleteBackup,
  useDownloadBackup,
  useUploadBackup,
} from '@/entities/backup'
import type { BackupDto, BackupPart, BackupRunDto, BackupsDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Button } from '@/shared/ui/form/Button'
import { toast } from '@/shared/ui/toast'
import { partsToRetry } from '../lib/selection'
import { BackupDialog } from './BackupDialog'
import { BackupList } from './BackupList'
import { RestoreDialog } from './RestoreDialog'
import { RunLine } from './RunLine'
import { useFigures } from './useFigures'

type Asking =
  | { kind: 'backup' }
  | { kind: 'restore'; backupId?: string; parts?: readonly BackupPart[] }
  | { kind: 'delete'; backup: BackupDto }
  | null

/**
 * ADMCFG's backups (ROADMAP step 109, decision 124): "Back up data", "Restore data" and "Upload a
 * backup"; the operation running with its progress, the last restore and what it found, the space
 * left, and the backups. When an operation ends, it says how; after a restore, every screen's
 * data is read again.
 */
export function BackupsManager({ status }: { status: BackupsDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const figures = useFigures()
  const queryClient = useQueryClient()
  const remove = useDeleteBackup()
  const download = useDownloadBackup()
  const upload = useUploadBackup()
  const fileInput = useRef<HTMLInputElement>(null)
  const [asking, setAsking] = useState<Asking>(null)
  const busy = status.running !== null
  const restorable = status.backups.some(isRestorable)
  const lastRestore = status.restores[0]

  // An operation that ends while the panel is open says how; a restore has every screen read again.
  const previous = useRef<BackupRunDto | null>(status.running)
  useEffect(() => {
    const ended = previous.current
    previous.current = status.running
    if (!ended || status.running) return
    if (ended.kind === 'restore') {
      const restore = status.restores.find((candidate) => candidate.id === ended.id)
      if (restore?.status === 'done') {
        void queryClient.invalidateQueries()
        toast.success(t('backups.finished.restore', { rows: figures.count(restore.rows) }))
      } else if (restore) toast.error(t('backups.failed.restore'))
      return
    }
    const backup = status.backups.find((candidate) => candidate.id === ended.id)
    if (backup?.status === 'done')
      toast.success(t('backups.finished.backup', { file: backup.fileName }))
    else if (backup) toast.error(t('backups.failed.backup', { error: backup.error ?? '' }))
  }, [status, queryClient, t, figures])

  return (
    <div className="flex flex-col gap-3 p-3 font-sans text-label">
      <p className="text-text-secondary">{t('backups.intro')}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="primary"
          icon={DatabaseBackup}
          disabled={busy}
          onClick={() => setAsking({ kind: 'backup' })}
        >
          {t('backups.backUp')}
        </Button>
        <Button
          icon={ArchiveRestore}
          disabled={busy || !restorable}
          onClick={() => setAsking({ kind: 'restore' })}
        >
          {t('backups.restore')}
        </Button>
        <Button icon={Upload} busy={upload.isPending} onClick={() => fileInput.current?.click()}>
          {t('backups.upload')}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".zip,application/zip"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            upload.mutate(file, {
              onSuccess: (backup) =>
                toast.success(t('backups.uploaded', { file: backup.fileName })),
              onError: (error) => toast.error(error.message),
            })
          }}
        />
      </div>
      {upload.progress && (
        <p role="status" className="text-info">
          {t('backups.uploading', {
            sent: figures.size(upload.progress.sent),
            size: figures.size(upload.progress.size),
          })}
        </p>
      )}
      {status.running && <RunLine run={status.running} />}
      {!status.running && lastRestore && lastRestore.status !== 'running' && (
        <LastRestore
          restore={lastRestore}
          onRetry={(parts) => setAsking({ kind: 'restore', backupId: lastRestore.backupId, parts })}
        />
      )}
      {status.freeBytes !== null && (
        <p className="text-text-secondary">
          {t('backups.free', { size: figures.size(status.freeBytes) })}
        </p>
      )}
      <BackupList
        backups={status.backups}
        busy={busy}
        downloading={download.isPending ? (download.variables?.id ?? null) : null}
        onDownload={(backup) =>
          download.mutate(backup, { onError: (error) => toast.error(error.message) })
        }
        onRestore={(backup) => setAsking({ kind: 'restore', backupId: backup.id })}
        onDelete={(backup) => setAsking({ kind: 'delete', backup })}
      />
      {asking?.kind === 'backup' && (
        <BackupDialog status={status} onClose={() => setAsking(null)} />
      )}
      {asking?.kind === 'restore' && (
        <RestoreDialog
          status={status}
          backupId={asking.backupId}
          parts={asking.parts}
          onClose={() => setAsking(null)}
        />
      )}
      <ConfirmDialog
        open={asking?.kind === 'delete'}
        onClose={() => {
          remove.reset()
          setAsking(null)
        }}
        title={t('backups.deleteTitle')}
        message={
          <>
            {asking?.kind === 'delete' &&
              t('backups.deleteMessage', {
                file: asking.backup.fileName,
                date: `${format.date(asking.backup.madeAt)} ${format.time(asking.backup.madeAt)}`,
              })}
            {remove.error && (
              <span role="alert" className="mt-2 block text-down">
                {remove.error.message}
              </span>
            )}
          </>
        }
        confirmLabel={t('backups.deleteConfirm')}
        tone="danger"
        busy={remove.isPending}
        onConfirm={() => {
          if (asking?.kind !== 'delete') return
          remove.mutate(asking.backup.id, {
            onSuccess: () => {
              toast.success(t('backups.deleted'))
              setAsking(null)
            },
          })
        }}
      />
    </div>
  )
}

/** How the last restore ended: what it wrote, or the references it would break and the parts to add. */
function LastRestore({
  restore,
  onRetry,
}: {
  restore: BackupsDto['restores'][number]
  onRetry: (parts: BackupPart[]) => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const figures = useFigures()
  const at = `${format.date(restore.finishedAt ?? restore.startedAt)} ${format.time(restore.finishedAt ?? restore.startedAt)}`
  const parts = restore.parts.map((part) => t(`backups.parts.${part}`)).join(', ')
  if (restore.status === 'done')
    return (
      <p className="text-up">
        {t('backups.lastRestore.done', {
          time: at,
          file: restore.backupFileName,
          parts,
          rows: figures.count(restore.rows),
          files: figures.count(restore.filesWritten),
        })}
        {restore.referencesCleared > 0 &&
          ` ${t('backups.lastRestore.cleared', { count: restore.referencesCleared, value: figures.count(restore.referencesCleared) })}`}
      </p>
    )
  if (restore.problems.length === 0)
    return (
      <p className="text-down">
        {t('backups.lastRestore.failed', { time: at, parts, error: restore.error ?? '' })}
      </p>
    )
  return (
    <div className="flex flex-col gap-1 border border-accent-amber/50 bg-accent-amber/5 px-2 py-1.5">
      <p className="font-semibold text-accent-amber">
        {t('backups.lastRestore.problems', { time: at, file: restore.backupFileName, parts })}
      </p>
      <ul className="list-disc pl-5">
        {restore.problems.map((problem) => (
          <li key={`${problem.table}-${problem.references}-${problem.part}`}>
            {t('backups.lastRestore.problem', {
              count: problem.rows,
              rows: figures.count(problem.rows),
              table: problem.table,
              references: problem.references,
              part: t(`backups.parts.${problem.part}`),
            })}
          </li>
        ))}
      </ul>
      <div>
        <Button size="sm" icon={ArchiveRestore} onClick={() => onRetry(partsToRetry(restore))}>
          {t('backups.lastRestore.again')}
        </Button>
      </div>
    </div>
  )
}
