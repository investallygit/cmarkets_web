import { ArchiveRestore, Download, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isDownloadable, isRestorable } from '@/entities/backup'
import { BACKUP_PARTS, type BackupDto, type BackupStatus } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Badge, type BadgeTone } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/form/Button'
import { useFigures } from './useFigures'

const STATUS_TONES: Record<BackupStatus, BadgeTone> = {
  running: 'info',
  done: 'up',
  failed: 'down',
}

interface BackupListProps {
  backups: readonly BackupDto[]
  /** An operation runs: nothing is restored nor deleted meanwhile. */
  busy: boolean
  downloading: string | null
  onDownload: (backup: BackupDto) => void
  onRestore: (backup: BackupDto) => void
  onDelete: (backup: BackupDto) => void
}

/**
 * The backups, newest first (ROADMAP steps 109 and 111): when their data was copied, where they
 * come from, their parts, size and author, and where they stand: waiting on the server until a
 * time, or gone from it and why. One waiting is downloaded (then leaves the server), restored or
 * deleted. A failed one says why.
 */
export function BackupList({
  backups,
  busy,
  downloading,
  onDownload,
  onRestore,
  onDelete,
}: BackupListProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const figures = useFigures()
  if (backups.length === 0)
    return <p className="font-sans text-label text-text-secondary">{t('backups.none')}</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full font-sans text-label">
        <caption className="sr-only">{t('backups.listCaption')}</caption>
        <thead className="text-left text-text-secondary">
          <tr>
            <th scope="col" className="py-1 pr-3 font-normal">
              {t('backups.columns.madeAt')}
            </th>
            <th scope="col" className="py-1 pr-3 font-normal">
              {t('backups.columns.parts')}
            </th>
            <th scope="col" className="py-1 pr-3 text-right font-normal">
              {t('backups.columns.size')}
            </th>
            <th scope="col" className="py-1 pr-3 font-normal">
              {t('backups.columns.by')}
            </th>
            <th scope="col" className="py-1 pr-3 font-normal">
              {t('backups.columns.status')}
            </th>
            <th scope="col" className="py-1 text-right font-normal">
              {t('backups.columns.actions')}
            </th>
          </tr>
        </thead>
        <tbody>
          {backups.map((backup) => {
            const parts = backup.contents.map((content) => content.part)
            const whole = parts.length === BACKUP_PARTS.length
            return (
              <tr key={backup.id} className="border-t border-border align-top">
                <td className="py-1.5 pr-3 whitespace-nowrap">
                  <span className="font-mono tabular-nums">
                    {format.date(backup.madeAt)} {format.time(backup.madeAt)}
                  </span>
                  <br />
                  <span className="text-caption text-text-secondary">
                    {t(`backups.origins.${backup.origin}`)}
                    {backup.note && ` · ${backup.note}`}
                  </span>
                </td>
                <td className="py-1.5 pr-3">
                  {backup.status === 'done' || parts.length > 0
                    ? whole
                      ? t('backups.wholeData')
                      : parts.map((part) => t(`backups.parts.${part}`)).join(', ')
                    : '—'}
                  {backup.status === 'done' && (
                    <span className="block text-caption text-text-secondary">
                      {t('backups.rowsCount', {
                        count: backup.rows,
                        value: figures.count(backup.rows),
                      })}
                    </span>
                  )}
                </td>
                <td className="py-1.5 pr-3 text-right font-mono tabular-nums whitespace-nowrap">
                  {backup.bytes === null ? '—' : figures.size(backup.bytes)}
                </td>
                <td className="py-1.5 pr-3">{backup.by}</td>
                <td className="py-1.5 pr-3">
                  {backup.removal ? (
                    <Badge tone="neutral">{t(`backups.removals.${backup.removal}`)}</Badge>
                  ) : (
                    <Badge tone={STATUS_TONES[backup.status]}>
                      {t(`backups.statuses.${backup.status}`)}
                    </Badge>
                  )}
                  {backup.keptUntil && (
                    <span className="block text-caption text-text-secondary">
                      {t(
                        backup.origin === 'uploaded'
                          ? 'backups.keptForRestore'
                          : 'backups.keptUntil',
                        {
                          date: `${format.date(backup.keptUntil)} ${format.time(backup.keptUntil)}`,
                        },
                      )}
                    </span>
                  )}
                  {backup.blocker && backup.blocker !== 'removed' && (
                    <span className="block text-caption text-accent-amber">
                      {t(`backups.blockers.${backup.blocker}`)}
                    </span>
                  )}
                  {backup.error && (
                    <span className="block text-caption text-down">{backup.error}</span>
                  )}
                </td>
                <td className="py-1.5">
                  <div className="flex justify-end gap-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={Download}
                      aria-label={t('backups.download', { file: backup.fileName })}
                      title={t('backups.download', { file: backup.fileName })}
                      disabled={!isDownloadable(backup)}
                      busy={downloading === backup.id}
                      onClick={() => onDownload(backup)}
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={ArchiveRestore}
                      aria-label={t('backups.restoreThis', { file: backup.fileName })}
                      title={t('backups.restoreThis', { file: backup.fileName })}
                      disabled={busy || !isRestorable(backup)}
                      onClick={() => onRestore(backup)}
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={Trash2}
                      aria-label={t('backups.delete', { file: backup.fileName })}
                      title={t('backups.delete', { file: backup.fileName })}
                      disabled={busy || backup.status !== 'done' || backup.removedAt !== null}
                      onClick={() => onDelete(backup)}
                    />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
