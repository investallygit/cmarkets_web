import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useRecordOrganizationAml } from '@/entities/account'
import { isApiError } from '@/shared/api'
import type { OrganizationAmlDto } from '@/shared/api/contracts'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { Textarea } from '@/shared/ui/form/Textarea'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'

/** CMarket.Api's Organization: the licence's length, and the managers' and the owners'. */
const LICENCE_MAX_LENGTH = 80
const PEOPLE_MAX_LENGTH = 500

interface AmlDialogProps {
  /** The check to record or update; null closes the dialog. */
  aml: OrganizationAmlDto | null
  onClose: () => void
}

/** Record the AML check of an organisation: the managers and beneficial owners, its licence. */
export function AmlDialog({ aml, onClose }: AmlDialogProps) {
  const { t } = useTranslation()
  return (
    <Dialog
      open={aml !== null}
      onClose={onClose}
      title={t('deskRoles.aml.title', { name: aml?.name ?? '' })}
      width={480}
    >
      {aml && <AmlForm aml={aml} onClose={onClose} />}
    </Dialog>
  )
}

/** Mounted with each opening: the check as last recorded. */
function AmlForm({ aml, onClose }: { aml: OrganizationAmlDto; onClose: () => void }) {
  const { t } = useTranslation()
  const record = useRecordOrganizationAml()
  const [licence, setLicence] = useState(aml.licence ?? '')
  const [managers, setManagers] = useState(aml.managers ?? '')
  const [owners, setOwners] = useState(aml.beneficialOwners ?? '')
  const [submitted, setSubmitted] = useState(false)
  const serverError = isApiError(record.error, 400)
    ? (Object.values(record.error.problem.errors ?? {})[0]?.[0] ?? record.error.message)
    : record.error?.message
  const required = (value: string) =>
    submitted && value.trim() === '' ? t('deskRoles.aml.required') : undefined

  const submit = () => {
    setSubmitted(true)
    if (managers.trim() === '' || owners.trim() === '') return
    record.mutate(
      {
        id: aml.organizationId,
        input: {
          licence: licence.trim() === '' ? null : licence.trim(),
          managers: managers.trim(),
          beneficialOwners: owners.trim(),
        },
      },
      {
        onSuccess: () => {
          toast.success(t('deskRoles.aml.saved', { name: aml.name }))
          onClose()
        },
      },
    )
  }

  return (
    <form
      className="flex min-h-0 flex-col"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <DialogBody>
        <Field label={t('deskRoles.aml.licence')} hint={t('deskRoles.aml.licenceHint')}>
          <TextInput value={licence} onChange={setLicence} maxLength={LICENCE_MAX_LENGTH} />
        </Field>
        <Field
          label={t('deskRoles.aml.managers')}
          hint={t('deskRoles.aml.peopleHint')}
          error={required(managers)}
        >
          <Textarea
            value={managers}
            onChange={setManagers}
            rows={3}
            maxLength={PEOPLE_MAX_LENGTH}
            required
          />
        </Field>
        <Field
          label={t('deskRoles.aml.beneficialOwners')}
          hint={t('deskRoles.aml.peopleHint')}
          error={required(owners)}
        >
          <Textarea
            value={owners}
            onChange={setOwners}
            rows={3}
            maxLength={PEOPLE_MAX_LENGTH}
            required
          />
        </Field>
        {serverError && (
          <p role="alert" className="font-sans text-data text-down">
            {serverError}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onClose}>
          {t('deskRoles.aml.cancel')}
        </Button>
        <Button type="submit" variant="primary" busy={record.isPending}>
          {t('deskRoles.aml.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}
