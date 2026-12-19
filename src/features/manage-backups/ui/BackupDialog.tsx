import { DatabaseBackup } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { backupEstimate, useStartBackup } from '@/entities/backup'
import { BACKUP_PARTS, type BackupPart, type BackupsDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'
import { PartChecklist } from './PartChecklist'
import { useFigures } from './useFigures'

const NOTE_MAX = 200

/**
 * "Back up data" (ROADMAP step 109): every part chosen at first, or some; each part with its size
 * now and the estimate of its backup, the total of the choice beside the space left on the server,
 * how the estimate is made, and a note. The backup is made on the server after the answer.
 */
export function BackupDialog({ status, onClose }: { status: BackupsDto; onClose: () => void }) {
  const { t } = useTranslation()
  const format = useFormat()
  const figures = useFigures()
  const start = useStartBackup()
  const [chosen, setChosen] = useState<BackupPart[]>([...BACKUP_PARTS])
  const [note, setNote] = useState('')
  const estimate = backupEstimate(status.parts, chosen)
  const tooBig = status.freeBytes !== null && estimate.bytes > status.freeBytes
  const rows = status.parts.map((part) => ({
    part: part.part,
    content: figures.content(part.tables, part.rows, part.files),
    size: figures.size(part.estimatedBytes),
    time: figures.duration(part.estimatedSeconds),
  }))

  return (
    <Dialog open onClose={onClose} title={t('backups.backupDialog.title')} width={680}>
      <form
        className="contents"
        onSubmit={(event) => {
          event.preventDefault()
          if (chosen.length === 0 || tooBig) return
          start.mutate(
            { parts: chosen, note: note.trim() || null },
            {
              onSuccess: () => {
                toast.success(t('backups.backupDialog.started'))
                onClose()
              },
            },
          )
        }}
      >
        <DialogBody className="flex flex-col gap-3">
          <p className="font-sans text-label text-text-secondary">
            {t('backups.backupDialog.intro')}
          </p>
          <PartChecklist
            legend={t('backups.backupDialog.parts')}
            rows={rows}
            chosen={chosen}
            onChange={setChosen}
          />
          <div role="status" aria-live="polite" className="font-sans text-label">
            <p className="font-semibold">
              {chosen.length === 0
                ? t('backups.estimate.nothing')
                : t('backups.estimate.total', {
                    size: figures.size(estimate.bytes),
                    time: figures.duration(estimate.seconds),
                  })}
            </p>
            <p className="text-text-secondary">
              {status.basis.source === 'lastBackup' && status.basis.since
                ? t('backups.estimate.basisLast', { date: format.date(status.basis.since) })
                : t('backups.estimate.basisDefault')}
              {status.freeBytes !== null &&
                ` ${t('backups.free', { size: figures.size(status.freeBytes) })}`}
            </p>
            {tooBig && (
              <p className="text-down">
                {t('backups.estimate.noSpace', { free: figures.size(status.freeBytes ?? 0) })}
              </p>
            )}
          </div>
          <Field label={t('backups.backupDialog.note')} hint={t('backups.backupDialog.noteHint')}>
            <TextInput
              value={note}
              onChange={(value) => setNote(value.slice(0, NOTE_MAX))}
              maxLength={NOTE_MAX}
            />
          </Field>
          {start.error && (
            <p role="alert" className="font-sans text-label text-down">
              {start.error.message}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            icon={DatabaseBackup}
            disabled={chosen.length === 0 || tooBig}
            busy={start.isPending}
          >
            {t('backups.backupDialog.start')}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
