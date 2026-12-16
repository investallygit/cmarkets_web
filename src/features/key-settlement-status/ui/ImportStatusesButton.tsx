import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useImportSettlement, useSettlementTemplate } from '@/entities/post-trade'
import { isApiError } from '@/shared/api'
import { saveBlob } from '@/shared/lib/download'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { FileDrop } from '@/shared/ui/form/FileDrop'
import { toast } from '@/shared/ui/toast'

/** The API's own limit on a file of statuses. */
const MAX_BYTES = 1024 * 1024

/**
 * "Statuses imported" (spec, screen 46; decision 107: CMarket's template, CSV or Excel, until the
 * CRCT's format is obtained): a row per agreement, all rows or none, the errors listed by row.
 */
export function ImportStatusesButton() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        {t('rfqPostTrade.filters.import')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('rfqPostTrade.import.title')}
        width={480}
      >
        {open && <ImportForm onDone={() => setOpen(false)} />}
      </Dialog>
    </>
  )
}

function ImportForm({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const upload = useImportSettlement()
  const template = useSettlementTemplate()
  const problems = isApiError(upload.error, 400)
    ? Object.entries(upload.error.problem.errors ?? {}).flatMap(([field, messages]) =>
        messages.map((message) => {
          const row = /^rows\[(\d+)\]/.exec(field)?.[1]
          return row ? t('rfqPostTrade.import.rowError', { row, message }) : message
        }),
      )
    : []
  const otherError = upload.error && !isApiError(upload.error, 400) ? upload.error.message : null
  const download = (format: 'csv' | 'xlsx') =>
    template.mutate(format, {
      onSuccess: (blob) => saveBlob(blob, `cmarkets_crct_statuses.${format}`),
    })

  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        if (!file) return
        upload.mutate(file, {
          onSuccess: (result) => {
            toast.success(
              t('rfqPostTrade.import.done', {
                updated: result.updated,
                unchanged: result.unchanged,
              }),
            )
            onDone()
          },
        })
      }}
    >
      <DialogBody>
        <p className="text-data text-secondary">{t('rfqPostTrade.import.intro')}</p>
        <div className="flex gap-2">
          <Button type="button" variant="info" size="sm" onClick={() => download('csv')}>
            {t('rfqPostTrade.import.templateCsv')}
          </Button>
          <Button type="button" variant="info" size="sm" onClick={() => download('xlsx')}>
            {t('rfqPostTrade.import.templateXlsx')}
          </Button>
        </div>
        <FileDrop file={file} onChange={setFile} accept=".csv,.xlsx" maxSize={MAX_BYTES} />
        {(problems.length > 0 || otherError) && (
          <ul role="alert" className="flex flex-col gap-0.5 text-data text-down">
            {otherError && <li>{otherError}</li>}
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onDone}>
          {t('rfqPostTrade.actions.cancel')}
        </Button>
        <Button type="submit" variant="primary" disabled={!file} busy={upload.isPending}>
          {t('rfqPostTrade.import.submit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
