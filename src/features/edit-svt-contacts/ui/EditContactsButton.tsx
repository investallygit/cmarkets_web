import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMarkContactsSent, useUpdateSvtContacts } from '@/entities/svt-compliance'
import { isApiError } from '@/shared/api'
import type { SvtContactDto, SvtContactRole } from '@/shared/api/contracts'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { TextInput } from '@/shared/ui/form/TextInput'
import { toast } from '@/shared/ui/toast'
import { CONTACT_ROLES } from '../config/roles'

/** The API's own limits. */
const NAME_MAX = 120
const EMAIL_MAX = 254
const PHONE_MAX = 32

/**
 * The SVT's declared contacts (spec, screen 47; Instruction 001/CRCT/2024, art. 22): a person per
 * role, each named, an address and a phone number if given.
 */
export function EditContactsButton({ contacts }: { contacts: SvtContactDto[] }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        {t('svtCompliance.contacts.edit')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('svtCompliance.contacts.dialog')}
        width={640}
      >
        {open && <ContactsForm contacts={contacts} onDone={() => setOpen(false)} />}
      </Dialog>
    </>
  )
}

function ContactsForm({ contacts, onDone }: { contacts: SvtContactDto[]; onDone: () => void }) {
  const { t } = useTranslation()
  const [rows, setRows] = useState<SvtContactDto[]>(() =>
    CONTACT_ROLES.map(
      (role) =>
        contacts.find((contact) => contact.role === role) ?? {
          role,
          name: '',
          email: null,
          phone: null,
        },
    ),
  )
  const save = useUpdateSvtContacts()
  const errors = isApiError(save.error, 400) ? save.error.problem.errors : undefined
  const edit = (role: SvtContactRole, change: Partial<SvtContactDto>) =>
    setRows((current) => current.map((row) => (row.role === role ? { ...row, ...change } : row)))
  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate(
          rows.map((row) => ({
            ...row,
            email: row.email?.trim() || null,
            phone: row.phone?.trim() || null,
          })),
          {
            onSuccess: () => {
              toast.success(t('svtCompliance.contacts.savedToast'))
              onDone()
            },
          },
        )
      }}
    >
      <DialogBody>
        <p className="text-data text-secondary">{t('svtCompliance.contacts.intro')}</p>
        {rows.map((row) => (
          <fieldset key={row.role} className="grid grid-cols-3 gap-2">
            <legend className="mb-1 font-sans text-title text-secondary uppercase">
              {t(`svtCompliance.contacts.${row.role}`)}
            </legend>
            <Field label={t('svtCompliance.contacts.name')} error={errors?.[row.role]?.[0]}>
              <TextInput
                value={row.name}
                onChange={(name) => edit(row.role, { name })}
                maxLength={NAME_MAX}
              />
            </Field>
            <Field label={t('svtCompliance.contacts.email')}>
              <TextInput
                type="email"
                value={row.email ?? ''}
                onChange={(email) => edit(row.role, { email })}
                maxLength={EMAIL_MAX}
              />
            </Field>
            <Field label={t('svtCompliance.contacts.phone')}>
              <TextInput
                value={row.phone ?? ''}
                onChange={(phone) => edit(row.role, { phone })}
                maxLength={PHONE_MAX}
              />
            </Field>
          </fieldset>
        ))}
        {save.error && !errors && (
          <p role="alert" className="text-data text-down">
            {save.error.message}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onDone}>
          {t('svtCompliance.cancel')}
        </Button>
        <Button type="submit" variant="primary" busy={save.isPending}>
          {t('svtCompliance.contacts.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** This year's list sent to the regulator, once the four contacts are declared. */
export function MarkContactsSentButton({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation()
  const mark = useMarkContactsSent()
  return (
    <Button
      size="sm"
      variant="success"
      disabled={disabled}
      busy={mark.isPending}
      onClick={() =>
        mark.mutate(undefined, {
          onSuccess: () => toast.success(t('svtCompliance.contacts.markedToast')),
        })
      }
    >
      {t('svtCompliance.contacts.markSent')}
    </Button>
  )
}
