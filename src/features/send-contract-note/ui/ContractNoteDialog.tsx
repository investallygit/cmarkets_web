import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  contractNoteTone,
  useContractNote,
  useContractNoteFile,
  usePostTradeAgreement,
} from '@/entities/post-trade'
import { isApiError } from '@/shared/api'
import type { ContractNoteDto, PostTradeDetailsDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { Textarea } from '@/shared/ui/form/Textarea'
import { TextInput } from '@/shared/ui/form/TextInput'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'

const NAME_MAX_LENGTH = 200
const ADDRESS_MAX_LENGTH = 500
const EMAIL_MAX_LENGTH = 254

/**
 * A third-party agreement's contract note (spec, screen 46: "PDF note for the end client of every
 * third-party agreement; sending status"; decision 108; ROADMAP step 96): the Back Office writes
 * the end client's name and address, which CMarket keeps for this note only, then downloads the
 * PDF or sends it to an address it enters. The others read its status.
 */
export function ContractNoteDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { t } = useTranslation()
  const details = usePostTradeAgreement(id)
  const number = details.data?.agreement.number
  return (
    <Dialog
      open={id !== null}
      onClose={onClose}
      title={number ? t('rfqReconciliation.notes.title', { number }) : ''}
      width={520}
    >
      {id !== null && (
        <QueryView query={details}>
          {(data) =>
            data.contractNote && (
              <NoteForm details={data} note={data.contractNote} onClose={onClose} />
            )
          }
        </QueryView>
      )}
    </Dialog>
  )
}

function NoteForm({
  details,
  note,
  onClose,
}: {
  details: PostTradeDetailsDto
  note: ContractNoteDto
  onClose: () => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const agreement = details.agreement
  const editable = details.actions.contractNote
  const save = useContractNote()
  const file = useContractNoteFile()
  const [name, setName] = useState(note.clientName ?? '')
  const [address, setAddress] = useState(note.clientAddress ?? '')
  const [email, setEmail] = useState(note.sentTo ?? '')
  const [submitted, setSubmitted] = useState<'download' | 'send' | null>(null)
  const server = isApiError(save.error, 400) ? save.error.problem.errors : undefined
  const otherError =
    (save.error && !isApiError(save.error, 400) ? save.error.message : null) ??
    (file.error ? file.error.message : null)
  const nameError =
    (submitted && name.trim() === '' ? t('rfqReconciliation.notes.clientName') : undefined) ??
    server?.clientName?.[0]
  const addressError =
    (submitted && address.trim() === '' ? t('rfqReconciliation.notes.clientAddress') : undefined) ??
    server?.clientAddress?.[0]
  const emailError =
    (submitted === 'send' && email.trim() === ''
      ? t('rfqReconciliation.notes.email')
      : undefined) ?? server?.email?.[0]

  const submit = (action: 'download' | 'send') => {
    setSubmitted(action)
    if (name.trim() === '' || address.trim() === '') return
    if (action === 'send' && email.trim() === '') return
    const input = {
      clientName: name.trim(),
      clientAddress: address.trim(),
      email: action === 'send' ? email.trim() : null,
    }
    save.mutate(
      { id: agreement.id, input },
      {
        onSuccess: () => {
          if (action === 'send') {
            toast.success(t('rfqReconciliation.notes.sentToast', { to: input.email }))
            onClose()
            return
          }
          file.mutate(agreement.id, {
            onSuccess: (blob) => saveBlob(blob, `${agreement.number}-contract-note.pdf`),
          })
        },
      },
    )
  }

  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        submit('send')
      }}
    >
      <DialogBody>
        <p className="text-data text-secondary">{t('rfqReconciliation.notes.intro')}</p>
        <p className={`font-sans text-data ${contractNoteTone(note.status)}`}>
          {t(`rfqReconciliation.notes.${note.status}`)}
          {note.sentAt &&
            note.sentTo &&
            ` · ${t('rfqReconciliation.notes.sentLine', {
              to: note.sentTo,
              date: `${format.date(note.sentAt)} ${format.time(note.sentAt)}`,
              by: note.sentBy ?? '',
            })}`}
        </p>
        {editable ? (
          <>
            <Field label={t('rfqReconciliation.notes.clientName')} error={nameError}>
              <TextInput value={name} onChange={setName} maxLength={NAME_MAX_LENGTH} />
            </Field>
            <Field label={t('rfqReconciliation.notes.clientAddress')} error={addressError}>
              <Textarea
                value={address}
                onChange={setAddress}
                rows={3}
                maxLength={ADDRESS_MAX_LENGTH}
              />
            </Field>
            <Field
              label={t('rfqReconciliation.notes.email')}
              hint={t('rfqReconciliation.notes.emailHint')}
              error={emailError}
            >
              <TextInput
                type="email"
                value={email}
                onChange={setEmail}
                maxLength={EMAIL_MAX_LENGTH}
              />
            </Field>
          </>
        ) : (
          <p className="text-data text-secondary">{t('rfqReconciliation.notes.readOnly')}</p>
        )}
        {otherError && (
          <p role="alert" className="font-sans text-data text-down">
            {otherError}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onClose}>
          {t('rfqReconciliation.close')}
        </Button>
        {editable && (
          <>
            <Button
              type="button"
              variant="secondary"
              busy={(save.isPending && submitted === 'download') || file.isPending}
              onClick={() => submit('download')}
            >
              {t('rfqReconciliation.notes.download')}
            </Button>
            <Button type="submit" variant="primary" busy={save.isPending && submitted === 'send'}>
              {t('rfqReconciliation.notes.send')}
            </Button>
          </>
        )}
      </DialogFooter>
    </form>
  )
}
