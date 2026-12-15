import { X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useRaiseAgreementDispute } from '@/entities/rfq-agreement'
import { isApiError } from '@/shared/api'
import type { RfqAgreementDetailsDto } from '@/shared/api/contracts'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { FileDrop } from '@/shared/ui/form/FileDrop'
import { Textarea } from '@/shared/ui/form/Textarea'
import { toast } from '@/shared/ui/toast'

/** CMarket.Api's RfqAgreementDispute: three documents of a party's letter's types and size. */
const DOCUMENT_TYPES = '.pdf,.jpg,.jpeg,.png'
const DOCUMENT_MAX_SIZE = 10 * 1024 * 1024
const MAX_FILES = 3
const REASON_MAX_LENGTH = 1000

/**
 * "Raise a dispute" (spec, screen 23, eighth version: "on a concluded agreement, with reason and
 * documents; the counterparty and both SVTs are notified"; ROADMAP decision 110): a party's
 * Trader, Manager or Back Office, a reason and up to three documents.
 */
export function RaiseDisputeDialog({
  details,
  onClose,
}: {
  /** The concluded agreement disputed; null closes the dialog. */
  details: RfqAgreementDetailsDto | null
  onClose: () => void
}) {
  const { t } = useTranslation()
  return (
    <Dialog
      open={details !== null}
      onClose={onClose}
      title={t('rfqAgreements.dispute.raiseTitle', { number: details?.agreement.number ?? '' })}
      width={480}
    >
      {details && <RaiseForm details={details} onClose={onClose} />}
    </Dialog>
  )
}

/** Mounted with each opening: an empty form. */
function RaiseForm({ details, onClose }: { details: RfqAgreementDetailsDto; onClose: () => void }) {
  const { t } = useTranslation()
  const raise = useRaiseAgreementDispute()
  const [reason, setReason] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [submitted, setSubmitted] = useState(false)
  const { number, id } = details.agreement
  const serverErrors = isApiError(raise.error, 400) ? raise.error.problem.errors : undefined
  const reasonError =
    (submitted && reason.trim() === '' ? t('rfqAgreements.dispute.reasonRequired') : undefined) ??
    serverErrors?.reason?.[0]
  const filesError = serverErrors
    ? Object.entries(serverErrors).find(([key]) => key.startsWith('files'))?.[1]?.[0]
    : undefined
  const otherError = raise.error && !isApiError(raise.error, 400) ? raise.error.message : undefined

  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (reason.trim() === '') return
        raise.mutate(
          { id, input: { reason: reason.trim(), files } },
          {
            onSuccess: () => {
              toast.success(t('rfqAgreements.dispute.raised', { number }))
              onClose()
            },
          },
        )
      }}
    >
      <DialogBody>
        <p className="font-sans text-data text-secondary">
          {t('rfqAgreements.dispute.raiseIntro')}
        </p>
        <Field label={t('rfqAgreements.dispute.reason')} error={reasonError}>
          <Textarea value={reason} onChange={setReason} rows={4} maxLength={REASON_MAX_LENGTH} />
        </Field>
        <Field
          label={t('rfqAgreements.dispute.documents', { count: MAX_FILES })}
          hint={t('rfqAgreements.cancel.letterHint')}
          error={filesError}
        >
          {files.length < MAX_FILES ? (
            <FileDrop
              file={null}
              onChange={(file) => file && setFiles((current) => [...current, file])}
              accept={DOCUMENT_TYPES}
              maxSize={DOCUMENT_MAX_SIZE}
            />
          ) : (
            <p className="font-sans text-label text-secondary">
              {t('rfqAgreements.dispute.full', { count: MAX_FILES })}
            </p>
          )}
        </Field>
        {files.length > 0 && (
          <ul aria-label={t('rfqAgreements.dispute.attached')} className="flex flex-col gap-1">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center justify-between gap-2 border px-2 py-1 font-sans text-data"
              >
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  className="inline-flex size-6 items-center justify-center text-secondary hover:text-primary focus-visible:ring-1 focus-visible:ring-accent-amber focus-visible:outline-none"
                  aria-label={t('rfqAgreements.dispute.remove', { name: file.name })}
                  onClick={() => setFiles((current) => current.filter((_, at) => at !== index))}
                >
                  <X size={14} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        {otherError && (
          <p role="alert" className="font-sans text-data text-down">
            {otherError}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" variant="primary" busy={raise.isPending}>
          {t('rfqAgreements.dispute.raiseSubmit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
