import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useConfirmPostTrade,
  useRejectPostTrade,
  useReissueInstruction,
} from '@/entities/post-trade'
import { isApiError } from '@/shared/api'
import type { PostTradeDetailsDto } from '@/shared/api/contracts'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { Textarea } from '@/shared/ui/form/Textarea'
import { toast } from '@/shared/ui/toast'

const REASON_MAX_LENGTH = 500

/**
 * A signatory's buttons on an agreement (spec, screen 46: "Confirm (back office) and Reject with
 * reason buttons"; ROADMAP step 95): its party's confirmation of the terms, or their rejection with
 * a reason the counterparty's back office reads; the instruction issued again once the CRCT rejected
 * it. The server says which the reader may press.
 */
export function BackOfficeActions({ details }: { details: PostTradeDetailsDto }) {
  const { t } = useTranslation()
  const confirm = useConfirmPostTrade()
  const reissue = useReissueInstruction()
  const [rejecting, setRejecting] = useState(false)
  const { actions, agreement } = details
  if (!actions.confirm && !actions.reject && !actions.reissue) return null
  const error = confirm.error ?? reissue.error
  return (
    <div className="flex flex-wrap items-center gap-2">
      {actions.confirm && (
        <Button
          size="sm"
          variant="success"
          busy={confirm.isPending}
          onClick={() =>
            confirm.mutate(agreement.id, {
              onSuccess: () => toast.success(t('rfqPostTrade.actions.confirmed')),
            })
          }
        >
          {t('rfqPostTrade.actions.confirm')}
        </Button>
      )}
      {actions.reject && (
        <Button size="sm" variant="danger" onClick={() => setRejecting(true)}>
          {t('rfqPostTrade.actions.reject')}
        </Button>
      )}
      {actions.reissue && (
        <Button
          size="sm"
          variant="primary"
          busy={reissue.isPending}
          onClick={() =>
            reissue.mutate(agreement.id, {
              onSuccess: (next) =>
                toast.success(
                  t('rfqPostTrade.instruction.reissued', {
                    version: next.instruction?.version ?? 0,
                  }),
                ),
            })
          }
        >
          {t('rfqPostTrade.instruction.reissue')}
        </Button>
      )}
      {error && (
        <p role="alert" className="font-sans text-data text-down">
          {error.message}
        </p>
      )}
      <Dialog
        open={rejecting}
        onClose={() => setRejecting(false)}
        title={t('rfqPostTrade.actions.rejectTitle', { number: agreement.number })}
        width={480}
      >
        {rejecting && <RejectForm id={agreement.id} onClose={() => setRejecting(false)} />}
      </Dialog>
    </div>
  )
}

/** Mounted with each opening: an empty reason. */
function RejectForm({ id, onClose }: { id: string; onClose: () => void }) {
  const { t } = useTranslation()
  const reject = useRejectPostTrade()
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const server = isApiError(reject.error, 400) ? reject.error.problem.errors : undefined
  const reasonError =
    (submitted && reason.trim() === '' ? t('rfqPostTrade.actions.reasonHint') : undefined) ??
    server?.reason?.[0]
  const otherError =
    reject.error && !isApiError(reject.error, 400) ? reject.error.message : undefined
  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (reason.trim() === '') return
        reject.mutate(
          { id, reason: reason.trim() },
          {
            onSuccess: () => {
              toast.success(t('rfqPostTrade.actions.rejected'))
              onClose()
            },
          },
        )
      }}
    >
      <DialogBody>
        <Field
          label={t('rfqPostTrade.actions.reason')}
          hint={t('rfqPostTrade.actions.reasonHint')}
          error={reasonError}
        >
          <Textarea value={reason} onChange={setReason} rows={3} maxLength={REASON_MAX_LENGTH} />
        </Field>
        {otherError && (
          <p role="alert" className="font-sans text-data text-down">
            {otherError}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onClose}>
          {t('rfqPostTrade.actions.cancel')}
        </Button>
        <Button type="submit" variant="danger" busy={reject.isPending}>
          {t('rfqPostTrade.actions.rejectSubmit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
