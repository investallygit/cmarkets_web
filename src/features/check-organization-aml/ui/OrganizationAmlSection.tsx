import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOrganizationAml } from '@/entities/account'
import type { OrganizationAmlDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { QueryView } from '@/shared/ui/QueryView'
import { AmlDialog } from './AmlDialog'

/**
 * USER, an account in an organisation: the organisation's AML check (spec section 17, ROADMAP
 * decision 113), its licence, managers and beneficial owners, who checked them and when; the
 * Admin records it, or updates it.
 */
export function OrganizationAmlSection({ organizationId }: { organizationId: string }) {
  const aml = useOrganizationAml(organizationId)
  return (
    <section className="flex flex-col gap-1.5 border p-2">
      <QueryView query={aml}>{(data) => <AmlCheck aml={data} />}</QueryView>
    </section>
  )
}

function AmlCheck({ aml }: { aml: OrganizationAmlDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [open, setOpen] = useState(false)
  const checked = aml.checkedAt !== null
  const people = [
    ['licence', aml.licence],
    ['managers', aml.managers],
    ['beneficialOwners', aml.beneficialOwners],
  ] as const

  return (
    <>
      <h3 className="font-sans text-label font-semibold uppercase text-secondary">
        {t('deskRoles.aml.title', { name: aml.name })}
      </h3>
      {checked ? (
        <>
          <dl className="flex flex-col gap-1">
            {people.map(([key, value]) => (
              <div key={key} className="flex flex-col">
                <dt className="font-sans text-title text-secondary">{t(`deskRoles.aml.${key}`)}</dt>
                <dd className="font-sans text-data whitespace-pre-line">{value ?? '–'}</dd>
              </div>
            ))}
          </dl>
          <p className="font-sans text-title text-secondary">
            {t('deskRoles.aml.checked', {
              date: aml.checkedAt ? format.date(aml.checkedAt) : '',
              name: aml.checkedBy ?? '',
            })}
          </p>
        </>
      ) : (
        <p role="note" className="font-sans text-data text-warning">
          {t('deskRoles.aml.notChecked')}
        </p>
      )}
      <Button onClick={() => setOpen(true)}>
        {t(checked ? 'deskRoles.aml.update' : 'deskRoles.aml.record')}
      </Button>
      <AmlDialog aml={open ? aml : null} onClose={() => setOpen(false)} />
    </>
  )
}
