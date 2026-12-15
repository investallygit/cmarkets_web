import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCloseAgreementDispute } from '@/entities/rfq-agreement'
import { isApiError } from '@/shared/api'
import type { RfqAgreementDetailsDto, RfqCloseAgreementDisputeInput } from '@/shared/api/contracts'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { SegmentedControl } from '@/shared/ui/form/SegmentedControl'
import { Textarea } from '@/shared/ui/form/Textarea'
import { toast } from '@/shared/ui/toast'

const NOTE_MAX_LENGTH = 500

type Outcome = RfqCloseAgreementDisputeInput['outcome']

/**
 * Closing the open dispute (ROADMAP decision 110): either party's Trader, Manager or Back Office,
 * settled amicably or, failing that, referred to the regulator (Market Convention, art. 32), with
 * a note; the other party and both SVTs are told.
 */
export function CloseDisputeDialog({
  details,
  onClose,
}: {
  /** The agreement whose dispute is open; null closes the dialog. */
  details: RfqAgreementDetailsDto | null
  onClose: () => void
}) {
  const { t } = useTranslation()
  return (
    <Dialog
      open={details !== null}
      onClose={onClose}
      title={t('rfqAgreements.dispute.closeTitle', { number: details?.agreement.number ?? '' })}
      width={480}
    >
      {details && <CloseForm details={details} onClose={onClose} />}
    </Dialog>
  )
}

/** Mounted with each opening: nothing chosen. */
function CloseForm({ details, onClose }: { details: RfqAgreementDetailsDto; onClose: () => void }) {
  const { t } = useTranslation()
  const close = useCloseAgreementDispute()
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const { number, id } = details.agreement
  const serverErrors = isApiError(close.error, 400) ? close.error.problem.errors : undefined
  const outcomeError =
    (submitted && outcome === null ? t('rfqAgreements.dispute.outcomeRequired') : undefined) ??
    serverErrors?.outcome?.[0]
  const noteError =
    (submitted && note.trim() === '' ? t('rfqAgreements.dispute.noteRequired') : undefined) ??
    serverErrors?.note?.[0]
  const otherError = close.error && !isApiError(close.error, 400) ? close.error.message : undefined

  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (outcome === null || note.trim() === '') return
        close.mutate(
          { id, input: { outcome, note: note.trim() } },
          {
            onSuccess: () => {
              toast.success(t('rfqAgreements.dispute.closed', { number }))
              onClose()
            },
          },
        )
      }}
    >
      <DialogBody>
        <p className="font-sans text-data text-secondary">
          {t('rfqAgreements.dispute.closeIntro')}
        </p>
        <Field label={t('rfqAgreements.dispute.outcome')} group error={outcomeError}>
          <SegmentedControl
            value={outcome}
            options={[
              {
                value: 'settledAmicably',
                label: t('rfqAgreements.dispute.status.settledAmicably'),
              },
              {
                value: 'referredToRegulator',
                label: t('rfqAgreements.dispute.status.referredToRegulator'),
              },
            ]}
            onChange={setOutcome}
          />
        </Field>
        <Field
          label={t('rfqAgreements.dispute.note')}
          hint={t('rfqAgreements.dispute.noteHint')}
          error={noteError}
        >
          <Textarea value={note} onChange={setNote} rows={3} maxLength={NOTE_MAX_LENGTH} />
        </Field>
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
        <Button type="submit" variant="primary" busy={close.isPending}>
          {t('rfqAgreements.dispute.closeSubmit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
