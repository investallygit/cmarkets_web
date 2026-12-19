import { useTranslation } from 'react-i18next'
import { progressOf } from '@/entities/backup'
import type { BackupRunDto } from '@/shared/api/contracts'
import { useFigures } from './useFigures'

/**
 * The operation running (ROADMAP step 109): a backup, the backup a restore makes first, or the
 * restore; its step, the table it is on and a bar of how far it is. A live region: a screen reader
 * hears the step change, not every row.
 */
export function RunLine({ run }: { run: BackupRunDto }) {
  const { t } = useTranslation()
  const figures = useFigures()
  const progress = progressOf(run)
  const step = t(`backups.run.steps.${run.step}`)
  return (
    <div className="flex flex-col gap-1 border border-info/40 bg-info/5 px-2 py-1.5">
      <p role="status" className="font-sans text-label font-semibold text-info">
        {t(`backups.run.${run.kind}`)} {step}
        {progress !== null && ` · ${Math.round(progress * 100)} %`}
      </p>
      {progress !== null && (
        <progress
          className="h-1.5 w-full accent-info"
          max={run.total}
          value={run.done}
          aria-label={t(`backups.run.${run.kind}`)}
        />
      )}
      <p className="font-sans text-caption text-text-secondary">
        {run.total > 0 &&
          t('backups.run.progress', {
            done: figures.count(run.done),
            total: figures.count(run.total),
          })}
        {run.table && ` · ${run.table}`}
      </p>
    </div>
  )
}
