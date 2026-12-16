import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useImportSvtQuotes, useSvtQuoteTemplate } from '@/entities/svt-quote'
import { isApiError } from '@/shared/api'
import { saveBlob } from '@/shared/lib/download'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { FileDrop } from '@/shared/ui/form/FileDrop'
import { toast } from '@/shared/ui/toast'

/** The API's own limit on a file of quotes. */
const MAX_BYTES = 1024 * 1024

/**
 * "Bulk update by file" (spec, screen 45): the CSV or Excel template, a line a row, each posting
 * the SVT's quote or amending the live one; all rows or none, the errors listed by row.
 */
export function ImportQuotesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <Dialog open={open} onClose={onClose} title={t('rfqQuotes.mine.import.title')} width={480}>
      <ImportForm onDone={onClose} />
    </Dialog>
  )
}

function ImportForm({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const upload = useImportSvtQuotes()
  const template = useSvtQuoteTemplate()
  const problems = isApiError(upload.error, 400)
    ? Object.entries(upload.error.problem.errors ?? {}).flatMap(([field, messages]) =>
        messages.map((message) => {
          const row = /^rows\[(\d+)\]/.exec(field)?.[1]
          return row ? t('rfqQuotes.mine.import.rowError', { row, message }) : message
        }),
      )
    : []
  const otherError = upload.error && !isApiError(upload.error, 400) ? upload.error.message : null

  const download = (format: 'csv' | 'xlsx') =>
    template.mutate(format, { onSuccess: (blob) => saveBlob(blob, `cmarkets_quotes.${format}`) })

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
              t('rfqQuotes.mine.import.done', { posted: result.posted, amended: result.amended }),
            )
            onDone()
          },
        })
      }}
    >
      <DialogBody>
        <p className="text-data text-secondary">{t('rfqQuotes.mine.import.intro')}</p>
        <div className="flex gap-2">
          <Button type="button" variant="info" size="sm" onClick={() => download('csv')}>
            {t('rfqQuotes.mine.import.templateCsv')}
          </Button>
          <Button type="button" variant="info" size="sm" onClick={() => download('xlsx')}>
            {t('rfqQuotes.mine.import.templateXlsx')}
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
          {t('rfqQuotes.mine.form.cancel')}
        </Button>
        <Button type="submit" variant="primary" disabled={!file} busy={upload.isPending}>
          {t('rfqQuotes.mine.import.submit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
