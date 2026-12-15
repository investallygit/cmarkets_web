import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetDeskRoles } from '@/entities/organization'
import type { OrganizationMemberDto } from '@/shared/api/contracts'
import { Dialog, DialogBody, DialogFooter } from '@/shared/ui/Dialog'
import { Button } from '@/shared/ui/form/Button'
import { Checkbox } from '@/shared/ui/form/Checkbox'
import { toast } from '@/shared/ui/toast'

interface DeskRolesDialogProps {
  /** The member whose roles to set, an active Trader, Manager or CEO; null closes the dialog. */
  member: OrganizationMemberDto | null
  onClose: () => void
}

/**
 * The Back Office and Middle Office of an organisation (spec section 6, as the client's note of
 * 14 December 2026 asks after the Market Convention, art. 6): an administrator gives a member
 * either role, and a Back Office member the signatory's; a member with one no longer trades on
 * the RFQ (ROADMAP decision 102).
 */
export function DeskRolesDialog({ member, onClose }: DeskRolesDialogProps) {
  const { t } = useTranslation()
  const name = member ? (member.displayName ?? member.email) : ''
  return (
    <Dialog
      open={member !== null}
      onClose={onClose}
      title={t('deskRoles.dialog.title', { name })}
      width={480}
    >
      {member && <DeskRolesForm member={member} name={name} onClose={onClose} />}
    </Dialog>
  )
}

/** Mounted with each opening: the member's roles as they are. */
function DeskRolesForm({
  member,
  name,
  onClose,
}: {
  member: OrganizationMemberDto
  name: string
  onClose: () => void
}) {
  const { t } = useTranslation()
  const save = useSetDeskRoles()
  const hintId = useId()
  const [backOffice, setBackOffice] = useState(member.deskRoles.includes('backOffice'))
  const [middleOffice, setMiddleOffice] = useState(member.deskRoles.includes('middleOffice'))
  const [signatory, setSignatory] = useState(member.deskRoles.includes('signatory'))

  const submit = () =>
    save.mutate(
      {
        id: member.id,
        input: { backOffice, middleOffice, signatory: backOffice && signatory },
      },
      {
        onSuccess: () => {
          toast.success(t('deskRoles.dialog.saved', { name }))
          onClose()
        },
      },
    )

  return (
    <form
      className="flex min-h-0 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <DialogBody>
        <p className="font-sans text-data text-secondary">{t('deskRoles.dialog.intro')}</p>
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">{t('deskRoles.column')}</legend>
          <Checkbox
            checked={backOffice}
            onChange={(checked) => {
              setBackOffice(checked)
              if (!checked) setSignatory(false)
            }}
            label={t('deskRoles.roles.backOffice')}
          />
          <div className="flex flex-col gap-0.5 pl-5">
            <Checkbox
              checked={backOffice && signatory}
              onChange={setSignatory}
              disabled={!backOffice}
              label={t('deskRoles.roles.signatory')}
              aria-describedby={hintId}
            />
            <p id={hintId} className="font-sans text-title text-secondary">
              {t('deskRoles.dialog.signatoryHint')}
            </p>
          </div>
          <Checkbox
            checked={middleOffice}
            onChange={setMiddleOffice}
            label={t('deskRoles.roles.middleOffice')}
          />
        </fieldset>
        {save.error && (
          <p role="alert" className="font-sans text-data text-down">
            {save.error.message}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onClose}>
          {t('deskRoles.limits.cancel')}
        </Button>
        <Button type="submit" variant="primary" busy={save.isPending}>
          {t('deskRoles.dialog.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}
