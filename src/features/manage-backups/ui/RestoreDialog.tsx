import { ArchiveRestore, FolderOpen } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  backupEstimate,
  isRestorable,
  partsOf,
  restoreEstimate,
  useStartRestore,
  useUploadBackup,
} from '@/entities/backup'
import type { BackupDto, BackupPart, BackupsDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Checkbox } from '@/shared/ui/form/Checkbox'
import { Field } from '@/shared/ui/form/Field'
import { Select } from '@/shared/ui/form/Select'
import { toast } from '@/shared/ui/toast'
import { offeredParts } from '../lib/selection'
import { PartChecklist } from './PartChecklist'
import { useFigures } from './useFigures'

interface RestoreDialogProps {
  status: BackupsDto
  /** The backup the Admin restores from: the newest still on the server when none is given. */
  backupId?: string
  /** The parts chosen at first: every part of the backup when none are given. */
  parts?: readonly BackupPart[]
  onClose: () => void
}

/**
 * "Restore data" (ROADMAP steps 109 and 111): a backup file chosen on this computer, sent to the
 * server in parts and read there, or one still on the server; its parts (each with the time its
 * restore takes), the backup of what they hold now made first, and downloaded, unless the Admin
 * unticks it, what a restore replaces and keeps, and a box to tick before the danger button does
 * anything.
 */
export function RestoreDialog({ status, backupId, parts, onClose }: RestoreDialogProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const figures = useFigures()
  const start = useStartRestore()
  const upload = useUploadBackup()
  const fileInput = useRef<HTMLInputElement>(null)
  // The file just uploaded, until the list read again has it.
  const [uploaded, setUploaded] = useState<BackupDto | null>(null)
  const onServer = status.backups.filter(isRestorable)
  const restorable =
    uploaded && !onServer.some((candidate) => candidate.id === uploaded.id)
      ? [uploaded, ...onServer]
      : onServer
  const [id, setId] = useState(backupId ?? restorable[0]?.id ?? '')
  const backup = restorable.find((candidate) => candidate.id === id)
  const held = backup ? partsOf(backup) : []
  const [chosen, setChosen] = useState<BackupPart[]>(() => (parts ? [...parts] : held))
  const [backupFirst, setBackupFirst] = useState(true)
  const [understood, setUnderstood] = useState(false)
  const selected = offeredParts(chosen, held)
  const safety = backupFirst ? backupEstimate(status.parts, selected) : null
  const estimate = backup ? restoreEstimate(backup, selected, safety) : null
  const rows = (backup?.contents ?? []).map((content) => ({
    part: content.part,
    content: figures.content(content.tables, content.rows, content.files),
    size: content.files > 0 ? figures.size(content.fileBytes) : '',
    time: figures.duration(content.restoreSeconds),
  }))
  const ready = backup !== undefined && selected.length > 0 && understood

  return (
    <Dialog open onClose={onClose} title={t('backups.restoreDialog.title')} width={680}>
      <form
        className="contents"
        onSubmit={(event) => {
          event.preventDefault()
          if (!ready) return
          start.mutate(
            { id: backup.id, input: { parts: selected, backupFirst } },
            {
              onSuccess: () => {
                toast.success(t('backups.restoreDialog.started'))
                onClose()
              },
            },
          )
        }}
      >
        <DialogBody className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5 font-sans text-label">
            <span className="text-text-secondary">{t('backups.restoreDialog.backup')}</span>
            <div>
              <Button
                type="button"
                icon={FolderOpen}
                busy={upload.isPending}
                onClick={() => fileInput.current?.click()}
              >
                {t('backups.restoreDialog.chooseFile')}
              </Button>
            </div>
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
                  onSuccess: (backup) => {
                    setUploaded(backup)
                    setId(backup.id)
                    setChosen(partsOf(backup))
                  },
                })
              }}
            />
            <p className="text-caption text-text-secondary">
              {t('backups.restoreDialog.fileHint')}
            </p>
            {upload.progress && (
              <p role="status" className="text-info">
                {t('backups.uploading', {
                  sent: figures.size(upload.progress.sent),
                  size: figures.size(upload.progress.size),
                })}
              </p>
            )}
            {upload.error && (
              <p role="alert" className="text-down">
                {upload.error.message}
              </p>
            )}
            {uploaded && id === uploaded.id && (
              <p role="status" className="text-up">
                {t('backups.restoreDialog.uploaded', { file: uploaded.fileName })}
              </p>
            )}
          </div>
          {restorable.length > 0 && (
            <Field label={t('backups.restoreDialog.onServer')}>
              <Select
                value={id}
                onChange={(value) => {
                  setId(value)
                  const next = restorable.find((candidate) => candidate.id === value)
                  setChosen(next ? partsOf(next) : [])
                }}
                options={restorable.map((candidate) => ({
                  value: candidate.id,
                  label: `${format.date(candidate.madeAt)} ${format.time(candidate.madeAt)} · ${candidate.fileName}`,
                }))}
              />
            </Field>
          )}
          {backup && (
            <PartChecklist
              legend={t('backups.restoreDialog.parts')}
              rows={rows}
              chosen={selected}
              onChange={setChosen}
            />
          )}
          <Checkbox
            checked={backupFirst}
            onChange={setBackupFirst}
            label={t('backups.restoreDialog.backupFirst', {
              time: figures.duration(backupEstimate(status.parts, selected).seconds),
            })}
          />
          <ul className="list-disc pl-5 font-sans text-label text-text-secondary">
            <li>{t('backups.restoreDialog.replaces')}</li>
            {selected.includes('accounts') && <li>{t('backups.restoreDialog.accounts')}</li>}
            {backup && !backup.sameVersion && (
              <li className="text-accent-amber">{t('backups.restoreDialog.version')}</li>
            )}
            <li>{t('backups.restoreDialog.wait')}</li>
          </ul>
          {estimate && selected.length > 0 && (
            <p role="status" aria-live="polite" className="font-sans text-label font-semibold">
              {t('backups.restoreDialog.estimate', { time: figures.duration(estimate.seconds) })}
            </p>
          )}
          <Checkbox
            checked={understood}
            onChange={setUnderstood}
            highlight
            label={t('backups.restoreDialog.acknowledge')}
          />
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
            variant="danger"
            icon={ArchiveRestore}
            disabled={!ready}
            busy={start.isPending}
          >
            {t('backups.restoreDialog.start')}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
