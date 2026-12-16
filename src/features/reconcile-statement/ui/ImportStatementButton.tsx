import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useImportStatement, useStatementTemplate } from '@/entities/post-trade'
import { isApiError } from '@/shared/api'
import { useFormat } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { useNow } from '@/shared/lib/useNow'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { DateInput } from '@/shared/ui/form/DateInput'
import { Field } from '@/shared/ui/form/Field'
import { FileDrop } from '@/shared/ui/form/FileDrop'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'

/** The API's own limits on a statement. */
const MAX_BYTES = 1024 * 1024
const KEEPER_MAX_LENGTH = 120

/**
 * "Import of the CRCT statement sent by the account keeper" (spec, screen 46; ROADMAP step 96;
 * decision 107: CMarket's template, CSV or Excel, until the CRCT's format is obtained): the day it
 * was received, from which the 7 days to report a break run, and who sent it; all rows or none,
 * the errors listed by row; the same file once.
 */
export function ImportStatementButton() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        {t('rfqReconciliation.import.button')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('rfqReconciliation.import.title')}
        width={520}
      >
        {open && <ImportForm onDone={() => setOpen(false)} />}
      </Dialog>
    </>
  )
}

function ImportForm({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation()
  const format = useFormat()
  const today = format.day(useNow(60_000))
  const [file, setFile] = useState<File | null>(null)
  const [receivedOn, setReceivedOn] = useState<string | null>(today)
  const [keeper, setKeeper] = useState('')
  const upload = useImportStatement()
  const template = useStatementTemplate()
  const server = isApiError(upload.error, 400) ? upload.error.problem.errors : undefined
  const problems = Object.entries(server ?? {})
    .filter(([field]) => field !== 'receivedOn' && field !== 'accountKeeper')
    .flatMap(([field, messages]) =>
      messages.map((message) => {
        const row = /^rows\[(\d+)\]/.exec(field)?.[1]
        return row ? t('rfqReconciliation.import.rowError', { row, message }) : message
      }),
    )
  const otherError = upload.error && !isApiError(upload.error, 400) ? upload.error.message : null
  const download = (kind: 'csv' | 'xlsx') =>
    template.mutate(kind, {
      onSuccess: (blob) => saveBlob(blob, `cmarkets_crct_statement.${kind}`),
    })

  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        if (!file) return
        upload.mutate(
          { file, receivedOn, accountKeeper: keeper.trim() === '' ? null : keeper.trim() },
          {
            onSuccess: (result) => {
              toast.success(
                result.breaks === 0
                  ? t('rfqReconciliation.import.clean', { lines: result.lines })
                  : t('rfqReconciliation.import.done', {
                      lines: result.lines,
                      matched: result.matched,
                      breaks: result.breaks,
                      date: format.isoDate(result.deadline),
                    }),
              )
              onDone()
            },
          },
        )
      }}
    >
      <DialogBody>
        <p className="text-data text-secondary">{t('rfqReconciliation.import.intro')}</p>
        <div className="flex gap-2">
          <Button type="button" variant="info" size="sm" onClick={() => download('csv')}>
            {t('rfqReconciliation.import.templateCsv')}
          </Button>
          <Button type="button" variant="info" size="sm" onClick={() => download('xlsx')}>
            {t('rfqReconciliation.import.templateXlsx')}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label={t('rfqReconciliation.import.receivedOn')} error={server?.receivedOn?.[0]}>
            <DateInput value={receivedOn} onChange={setReceivedOn} />
          </Field>
          <Field
            label={t('rfqReconciliation.import.accountKeeper')}
            error={server?.accountKeeper?.[0]}
          >
            <TextInput value={keeper} onChange={setKeeper} maxLength={KEEPER_MAX_LENGTH} />
          </Field>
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
          {t('rfqReconciliation.cancel')}
        </Button>
        <Button type="submit" variant="primary" disabled={!file} busy={upload.isPending}>
          {t('rfqReconciliation.import.submit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
