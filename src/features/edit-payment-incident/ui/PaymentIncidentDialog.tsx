import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSavePaymentIncident } from '@/entities/payment-incident'
import { SecurityPicker } from '@/entities/security'
import { isApiError } from '@/shared/api'
import type { PaymentIncidentDto } from '@/shared/api/contracts'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { DateInput } from '@/shared/ui/form/DateInput'
import { Field } from '@/shared/ui/form/Field'
import { NumberInput } from '@/shared/ui/form/NumberInput'
import { Select } from '@/shared/ui/form/Select'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'
import {
  INCIDENT_KINDS,
  incidentForm,
  incidentInput,
  type IncidentForm,
} from '../model/incidentForm'

interface PaymentIncidentDialogProps {
  open: boolean
  /** The incident corrected; null for a new one. */
  incident: PaymentIncidentDto | null
  onClose: () => void
}

/**
 * CORR: a Treasury's payment incident entered by hand (eighth version; Instruction 01/CRCT/2021,
 * art. 10; ROADMAP decision 112), as PAYMENT_INCIDENTS writes it: the bond, the payment, its due
 * date, the day it was paid and the share paid (empty while unpaid), a note.
 */
export function PaymentIncidentDialog({ open, incident, onClose }: PaymentIncidentDialogProps) {
  const { t } = useTranslation()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={
        incident
          ? t('paymentIncidents.corr.edit', { title: incident.securityCode })
          : t('paymentIncidents.corr.formTitle')
      }
      width={560}
    >
      {open && (
        <IncidentFormBody key={incident?.id ?? 'new'} incident={incident} onClose={onClose} />
      )}
    </Dialog>
  )
}

function IncidentFormBody({
  incident,
  onClose,
}: {
  incident: PaymentIncidentDto | null
  onClose: () => void
}) {
  const { t } = useTranslation()
  const save = useSavePaymentIncident()
  const [form, setForm] = useState<IncidentForm>(() => incidentForm(incident))
  const [submitted, setSubmitted] = useState(false)
  const { errors, input } = incidentInput(form)
  const serverErrors = isApiError(save.error, 400) ? save.error.problem.errors : undefined
  const otherError = save.error && !isApiError(save.error, 400) ? save.error.message : undefined
  const error = (key: keyof IncidentForm, server: string = key) => {
    const local = submitted ? errors[key] : undefined
    return (local && t(`paymentIncidents.corr.errors.${local}`)) ?? serverErrors?.[server]?.[0]
  }
  const set = (change: Partial<IncidentForm>) => setForm((current) => ({ ...current, ...change }))
  const label = (key: keyof IncidentForm) => t(`paymentIncidents.corr.fields.${key}`)

  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (!input) return
        save.mutate(
          { id: incident?.id ?? null, incident: input },
          {
            onSuccess: (saved) => {
              toast.success(t('paymentIncidents.corr.saved', { title: saved.securityCode }))
              onClose()
            },
          },
        )
      }}
    >
      <DialogBody>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label={label('security')}
            error={error('security', 'securityId')}
            className="sm:col-span-2"
          >
            <SecurityPicker
              value={form.security?.code}
              types={['bond']}
              onSelect={(picked) => set({ security: { id: picked.id, code: picked.code } })}
              onClear={() => set({ security: null })}
            />
          </Field>
          <Field label={label('kind')} error={serverErrors?.kind?.[0]}>
            <Select
              value={form.kind}
              options={INCIDENT_KINDS.map((kind) => ({
                value: kind,
                label: t(`paymentIncidents.kinds.${kind}`),
              }))}
              onChange={(kind) => set({ kind })}
            />
          </Field>
          <Field label={label('dueDate')} error={error('dueDate')}>
            <DateInput value={form.dueDate} onChange={(dueDate) => set({ dueDate })} />
          </Field>
          <Field
            label={label('paidOn')}
            hint={t('paymentIncidents.corr.paidOnHint')}
            error={error('paidOn')}
          >
            <DateInput value={form.paidOn} onChange={(paidOn) => set({ paidOn })} />
          </Field>
          <Field
            label={label('paidPct')}
            hint={t('paymentIncidents.corr.paidPctHint')}
            error={error('paidPct')}
          >
            <NumberInput
              value={form.paidPct}
              onChange={(paidPct) => set({ paidPct })}
              decimals={0}
              suffix="%"
            />
          </Field>
          <Field label={label('note')} error={serverErrors?.note?.[0]} className="sm:col-span-2">
            <TextInput value={form.note} onChange={(note) => set({ note })} maxLength={200} />
          </Field>
        </div>
        {otherError && (
          <p role="alert" className="font-sans text-data text-down">
            {otherError}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button type="submit" variant="primary" busy={save.isPending}>
          {t('common.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}
