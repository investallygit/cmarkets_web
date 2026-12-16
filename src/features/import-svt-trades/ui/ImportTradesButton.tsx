import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useExternalTradesTemplate, useImportExternalTrades } from '@/entities/svt-compliance'
import { isApiError } from '@/shared/api'
import { saveBlob } from '@/shared/lib/download'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { FileDrop } from '@/shared/ui/form/FileDrop'
import { toast } from '@/shared/ui/toast'

/** The API's own limit on a file. */
const MAX_BYTES = 1024 * 1024

/**
 * "Import of off-platform trades" (spec, screen 47; ROADMAP decision 112: the SVT_TRADES template
 * takes the columns the screen shows): the SVT's trades made off CMarket, CSV or Excel, all rows or
 * none, the errors listed by row; a row of a reference already declared corrects its trade.
 */
export function ImportTradesButton() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button size="sm" variant="info" onClick={() => setOpen(true)}>
        {t('svtCompliance.import.button')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('svtCompliance.import.title')}
        width={520}
      >
        {open && <ImportForm onDone={() => setOpen(false)} />}
      </Dialog>
    </>
  )
}

function ImportForm({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const upload = useImportExternalTrades()
  const template = useExternalTradesTemplate()
  const server = isApiError(upload.error, 400) ? upload.error.problem.errors : undefined
  const problems = Object.entries(server ?? {}).flatMap(([field, messages]) =>
    messages.map((message) => {
      const row = /^rows\[(\d+)\]/.exec(field)?.[1]
      return row ? t('svtCompliance.import.rowError', { row, message }) : message
    }),
  )
  const otherError = upload.error && !isApiError(upload.error, 400) ? upload.error.message : null
  const download = (kind: 'csv' | 'xlsx') =>
    template.mutate(kind, { onSuccess: (blob) => saveBlob(blob, `SVT_TRADES-template.${kind}`) })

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
              t('svtCompliance.import.done', { added: result.added, corrected: result.corrected }),
            )
            onDone()
          },
        })
      }}
    >
      <DialogBody>
        <p className="text-data text-secondary">{t('svtCompliance.import.intro')}</p>
        <div className="flex gap-2">
          <Button type="button" variant="info" size="sm" onClick={() => download('csv')}>
            {t('svtCompliance.import.templateCsv')}
          </Button>
          <Button type="button" variant="info" size="sm" onClick={() => download('xlsx')}>
            {t('svtCompliance.import.templateXlsx')}
          </Button>
        </div>
        <FileDrop file={file} onChange={setFile} accept=".csv,.xlsx" maxSize={MAX_BYTES} />
        {(problems.length > 0 || otherError) && (
          <div role="alert">
            <ul className="flex flex-col gap-0.5 text-data text-down">
              {otherError && <li>{otherError}</li>}
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onDone}>
          {t('svtCompliance.cancel')}
        </Button>
        <Button type="submit" variant="primary" disabled={!file} busy={upload.isPending}>
          {t('svtCompliance.import.submit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
