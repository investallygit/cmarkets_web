import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useKeySettlement } from '@/entities/post-trade'
import { isApiError } from '@/shared/api'
import type { CrctStatus, PostTradeDetailsDto, PostTradeParty } from '@/shared/api/contracts'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { SegmentedControl } from '@/shared/ui/form/SegmentedControl'
import { Select } from '@/shared/ui/form/Select'
import { Textarea } from '@/shared/ui/form/Textarea'
import { toast } from '@/shared/ui/toast'

const NOTE_MAX_LENGTH = 500

/**
 * "Statuses keyed in" (spec, screen 46; decision 107): a Back Office user keys in the CRCT's
 * status, one of those that follow the current one, which the server lists; a delivery fail names
 * the party that failed, which its completion ratio counts.
 */
export function SettlementButton({ details }: { details: PostTradeDetailsDto }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  if (details.actions.statuses.length === 0) return null
  return (
    <>
      <Button size="sm" variant="primary" onClick={() => setOpen(true)}>
        {t('rfqPostTrade.settlement.update')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('rfqPostTrade.settlement.dialogTitle', { number: details.agreement.number })}
        width={480}
      >
        {open && <SettlementForm details={details} onClose={() => setOpen(false)} />}
      </Dialog>
    </>
  )
}

/** Mounted with each opening: the first status offered. */
function SettlementForm({
  details,
  onClose,
}: {
  details: PostTradeDetailsDto
  onClose: () => void
}) {
  const { t } = useTranslation()
  const key = useKeySettlement()
  const offered = details.actions.statuses
  const [status, setStatus] = useState<CrctStatus>(offered[0])
  const [failed, setFailed] = useState<PostTradeParty | null>(null)
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const server = isApiError(key.error, 400) ? key.error.problem.errors : undefined
  const failedError =
    (submitted && status === 'fail' && failed === null
      ? t('rfqPostTrade.settlement.failedParty')
      : undefined) ?? server?.failedParty?.[0]
  const otherError = key.error && !isApiError(key.error, 400) ? key.error.message : undefined
  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (status === 'fail' && failed === null) return
        key.mutate(
          {
            id: details.agreement.id,
            input: {
              status,
              failedParty: status === 'fail' ? failed : null,
              note: note.trim() === '' ? null : note.trim(),
            },
          },
          {
            onSuccess: () => {
              toast.success(t('rfqPostTrade.settlement.saved'))
              onClose()
            },
          },
        )
      }}
    >
      <DialogBody>
        <Field label={t('rfqPostTrade.settlement.status')} error={server?.status?.[0]}>
          <Select<CrctStatus>
            value={status}
            onChange={setStatus}
            options={offered.map((value) => ({ value, label: t(`rfqPostTrade.crct.${value}`) }))}
          />
        </Field>
        {status === 'fail' && (
          <Field label={t('rfqPostTrade.settlement.failedParty')} group error={failedError}>
            <SegmentedControl<PostTradeParty>
              value={failed}
              onChange={setFailed}
              options={[
                { value: 'buyer', label: t('rfqPostTrade.settlement.buyer') },
                { value: 'seller', label: t('rfqPostTrade.settlement.seller') },
              ]}
            />
          </Field>
        )}
        <Field label={t('rfqPostTrade.settlement.note')} error={server?.note?.[0]}>
          <Textarea value={note} onChange={setNote} rows={2} maxLength={NOTE_MAX_LENGTH} />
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
        <Button type="submit" variant="primary" busy={key.isPending}>
          {t('rfqPostTrade.settlement.submit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
