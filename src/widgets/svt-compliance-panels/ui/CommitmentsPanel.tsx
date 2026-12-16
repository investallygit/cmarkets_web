import { useTranslation } from 'react-i18next'
import { useSvtCommitments } from '@/entities/svt-compliance'
import { CodeOfConductButton } from '@/features/accept-code-of-conduct'
import {
  CONTACT_ROLES,
  EditContactsButton,
  MarkContactsSentButton,
} from '@/features/edit-svt-contacts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * Contacts and commitments (spec, screen 47: "Declared contacts (front office, back office, risk
 * control, compliance and AML), deadline for sending them to the regulator, acceptance of the SVT
 * Association's code of conduct"; Instruction 001/CRCT/2024, art. 22).
 */
export function CommitmentsPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const commitments = useSvtCommitments()
  return (
    <Panel title={t('panels.svtCommitments')} code="INSTR. 001/2024 ART. 22">
      <QueryView query={commitments}>
        {(data) => (
          <div className="flex flex-col gap-2 p-2 text-data">
            {data.contacts.length === 0 ? (
              <p className="text-secondary">{t('svtCompliance.contacts.none')}</p>
            ) : (
              <dl className="grid grid-cols-[10rem_1fr] gap-x-3 gap-y-0.5">
                {CONTACT_ROLES.map((role) => {
                  const contact = data.contacts.find((candidate) => candidate.role === role)
                  return [
                    <dt key={`${role}-role`} className="text-secondary">
                      {t(`svtCompliance.contacts.${role}`)}
                    </dt>,
                    <dd key={`${role}-name`} className="font-mono text-primary">
                      {contact?.name ?? '–'}
                      {contact?.email && (
                        <span className="ml-2 text-caption text-secondary">{contact.email}</span>
                      )}
                    </dd>,
                  ]
                })}
              </dl>
            )}
            <p className={data.sent ? 'text-up' : 'text-accent-amber'}>
              {data.sent && data.sentAt
                ? t('svtCompliance.contacts.sent', {
                    date: format.date(data.sentAt),
                    due: format.isoDate(data.dueBy),
                  })
                : t('svtCompliance.contacts.due', { date: format.isoDate(data.dueBy) })}
            </p>
            <div className="flex flex-wrap gap-2">
              <EditContactsButton contacts={data.contacts} />
              {!data.sent && (
                <MarkContactsSentButton disabled={data.contacts.length < CONTACT_ROLES.length} />
              )}
            </div>
            {data.code ? (
              <div className="flex flex-wrap items-center gap-2">
                <p className={data.code.acceptedAt ? 'text-up' : 'text-accent-amber'}>
                  {data.code.acceptedAt
                    ? t('svtCompliance.code.accepted', {
                        version: data.code.version,
                        date: format.date(data.code.acceptedAt),
                        name: data.code.acceptedBy ?? '',
                      })
                    : t('svtCompliance.code.toAccept', { version: data.code.version })}
                </p>
                <CodeOfConductButton code={data.code} />
              </div>
            ) : (
              <p className="text-secondary">{t('svtCompliance.code.none')}</p>
            )}
          </div>
        )}
      </QueryView>
    </Panel>
  )
}
