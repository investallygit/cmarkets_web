import { LoaderCircle, Plus, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isApiError } from '@/shared/api'
import {
  isChecking,
  uploadColumns,
  useImport,
  useImportRows,
  useImportTypes,
} from '@/entities/data-import'
import { AlertCheckedBox, FixRowDialog, ImportActions } from '@/features/review-import'
import { useRollBack } from '@/features/roll-back-import'
import { UploadForm } from '@/features/upload-data-file'
import type { ImportDto, ImportRowDto, ImportRowStatus } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'
import { PanelLoading } from '@/shared/ui/StatusViews'
import { alertField } from '../lib/alertField'
import { ImportCounters } from './ImportCounters'
import { ImportRowDialog } from './ImportRowDialog'
import { ImportRowsTable } from './ImportRowsTable'
import { ImportSteps } from './ImportSteps'

interface CurrentUploadPanelProps {
  /** The upload shown; null for the upload form. */
  importId: string | null
  /** The current session, the form's default. */
  sessionDate: string | null
  /** Opens an upload, or the form (null). */
  onOpen: (importId: string | null) => void
}

/**
 * Screen 6, current upload (POST /data/imports, GET /data/imports/{id}/rows, POST .../publish):
 * the five steps, the counters, the rows with their check, then Publish, Fix row, Replace file
 * and Discard. Publish stays disabled while an error remains or an alert is not ticked "checked".
 */
export function CurrentUploadPanel({ importId, sessionDate, onOpen }: CurrentUploadPanelProps) {
  const { t } = useTranslation()
  const upload = useImport(importId)
  const typeName = upload.data && t(`dataImport.types.${upload.data.type}`)

  return (
    <Panel
      title={
        upload.data
          ? t('panels.currentUploadOf', { file: upload.data.fileName })
          : t('panels.newUpload')
      }
      code="IMP"
      options={typeName && <span>{t('dataImport.typeLabel', { type: typeName })}</span>}
      bodyClassName="flex flex-col"
    >
      {importId === null ? (
        <>
          <ImportSteps status={null} />
          <UploadForm
            sessionDate={sessionDate}
            onUploaded={(created) => onOpen(created.id)}
            onOpenPending={onOpen}
          />
        </>
      ) : isApiError(upload.error, 404) || isApiError(upload.error, 400) ? (
        // An address that names no upload says so, with the way to a new one (B07).
        <div className="flex flex-col items-center gap-2 p-4 font-sans text-data text-secondary">
          <p>{t('dataImport.unknownUpload')}</p>
          <Button size="sm" onClick={() => onOpen(null)}>
            {t('panels.newUpload')}
          </Button>
        </div>
      ) : (
        <QueryView query={upload}>
          {(data) => <UploadView key={data.id} upload={data} onOpen={onOpen} />}
        </QueryView>
      )}
    </Panel>
  )
}

function UploadView({
  upload,
  onOpen,
}: {
  upload: ImportDto
  onOpen: (importId: string | null) => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const types = useImportTypes()
  const [filter, setFilter] = useState<ImportRowStatus | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // The row shown in full (a click or Enter on it), and the row Fix row types again.
  const [openId, setOpenId] = useState<string | null>(null)
  const [fixing, setFixing] = useState<ImportRowDto | null>(null)
  const rollBack = useRollBack()
  const checking = isChecking(upload.status)
  const rows = useImportRows(upload.id, filter, 1, !checking)
  const editable = upload.status === 'ready' || upload.status === 'rolledBack'

  // Today's template, or the one a retired file had: an old upload's rows show all the same.
  const columns = types.data ? uploadColumns(upload, types.data) : []
  const items = rows.data?.items ?? []
  // The first row to look at is selected until the Data admin picks another.
  const selected: ImportRowDto | null =
    items.find((row) => row.id === selectedId) ??
    items.find((row) => row.status === 'error' || (row.status === 'alert' && !row.checked)) ??
    null
  const opened = items.find((row) => row.id === openId) ?? null
  const when = (iso: string) => `${format.dayMonth(iso)} ${format.time(iso)}`
  const field = selected && alertField(selected)

  return (
    <>
      <ImportSteps status={upload.status} />
      <p className="px-3 pb-1 font-sans text-data text-secondary">
        {t('dataImport.uploadedBy', {
          when: when(upload.uploadedAt),
          name: upload.uploadedBy,
          session: format.isoDate(upload.sessionDate),
        })}
      </p>
      {checking ? (
        <p className="flex items-center gap-2 px-3 py-2 font-sans text-label text-warning">
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          {t('dataImport.checking', { count: upload.counts.read })}
        </p>
      ) : (
        <ImportCounters counts={upload.counts} filter={filter} onFilter={setFilter} />
      )}
      {upload.rollback && upload.status !== 'published' && (
        <p className="mx-3 mb-2 border border-down/50 bg-down/10 px-2 py-1 font-sans text-data text-primary">
          {t('dataImport.rolledBackBy', {
            when: when(upload.rollback.at),
            name: upload.rollback.by,
            reason: upload.rollback.reason,
          })}{' '}
          <span className="text-secondary">{t('dataImport.rolledBackHint')}</span>
        </p>
      )}
      <div className="min-h-24 flex-1 border-y">
        {checking ? (
          <PanelLoading />
        ) : (
          <QueryView query={types}>
            {() => (
              <QueryView query={rows}>
                {(page) => (
                  <ImportRowsTable
                    rows={page.items}
                    columns={columns}
                    selectedId={selected?.id ?? null}
                    onSelect={(row) => setSelectedId(row.id)}
                    onOpen={(row) => setOpenId(row.id)}
                    exportName={upload.fileName.replace(/\.\w+$/, '')}
                    emptyMessage={t('dataImport.noRows')}
                  />
                )}
              </QueryView>
            )}
          </QueryView>
        )}
      </div>
      <div className="grid shrink-0 gap-2 px-3 py-2">
        {selected && editable && (
          <>
            <p className="font-sans text-data text-secondary">
              {selected.status === 'alert'
                ? field
                  ? t('dataImport.selected.alert', {
                      row: selected.line - 1,
                      field: t(`dataImport.checkFields.${field}`),
                      source: t(`dataImport.sources.${upload.type}`),
                    })
                  : t('dataImport.selected.alertRow', {
                      row: selected.line - 1,
                      source: t(`dataImport.sources.${upload.type}`),
                    })
                : selected.status === 'error'
                  ? t('dataImport.selected.error', { row: selected.line - 1 })
                  : t('dataImport.selected.ok', { row: selected.line - 1 })}
            </p>
            <AlertCheckedBox upload={upload} row={selected} editable={editable} />
          </>
        )}
        {upload.status === 'published' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-auto font-sans text-label text-up">
              {t('dataImport.publishedBy', {
                when: when(upload.publishedAt ?? upload.uploadedAt),
                name: upload.publishedBy ?? '',
                count: upload.counts.read,
              })}
            </span>
            <Button variant="danger" icon={Undo2} onClick={() => rollBack.ask(upload)}>
              {t('dataImport.rollBack')}
            </Button>
            <Button icon={Plus} onClick={() => onOpen(null)}>
              {t('dataImport.upload.newUpload')}
            </Button>
          </div>
        )}
        {upload.status === 'discarded' && (
          <div className="flex items-center gap-2">
            <span className="mr-auto font-sans text-label text-secondary">
              {t('dataImport.discardedNote')}
            </span>
            <Button icon={Plus} onClick={() => onOpen(null)}>
              {t('dataImport.upload.newUpload')}
            </Button>
          </div>
        )}
        {(editable || checking) && (
          <ImportActions
            upload={upload}
            row={selected}
            onFixRow={setFixing}
            editable={editable}
            onReplaced={(created) => onOpen(created.id)}
          />
        )}
        <p className="font-sans text-caption text-secondary">
          {t(`dataImport.onPublish.${upload.type}`)}
        </p>
      </div>
      <ImportRowDialog
        upload={upload}
        rows={items}
        row={opened}
        columns={columns}
        editable={editable}
        onShow={(row) => {
          setSelectedId(row.id)
          setOpenId(row.id)
        }}
        onFix={(row) => {
          setOpenId(null)
          setFixing(row)
        }}
        onClose={() => setOpenId(null)}
      />
      {/* After the row's dialog, which closes first and gives the focus back to the table. */}
      <FixRowDialog
        upload={upload}
        row={fixing}
        columns={columns}
        onClose={() => setFixing(null)}
      />
      {rollBack.dialog}
    </>
  )
}
