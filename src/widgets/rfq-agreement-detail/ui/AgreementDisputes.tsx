import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { RfqAgreementDetailsDto, RfqPartyDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { SECTION, SECTION_HEADING } from './detailStyles'

/**
 * The agreement's disputes (spec, screen 23, eighth version; ROADMAP decision 110), oldest first:
 * the party that raised each, its reason and documents, its status, who closed it and the note;
 * "Raise a dispute" on a concluded agreement with none open, "Close the dispute" on the open one.
 */
export function AgreementDisputes({
  details,
  onRaise,
  onClose,
}: {
  details: RfqAgreementDetailsDto
  onRaise: () => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  const format = useFormat()
  const headingId = useId()
  const { disputes, canDispute, canCloseDispute } = details
  if (disputes.length === 0 && !canDispute) return null
  const when = (at: string) => `${format.date(at)} ${format.time(at)}`
  const who = (party: RfqPartyDto) => `${party.name} · ${party.organization}`

  return (
    <section aria-labelledby={headingId} className={SECTION}>
      <h3 id={headingId} className={SECTION_HEADING}>
        {t('rfqAgreements.dispute.section')}
      </h3>
      {disputes.length > 0 && (
        <ol className="flex flex-col gap-2">
          {disputes.map((dispute) => (
            <li key={dispute.id} className="flex flex-col gap-0.5">
              <p className="text-data text-secondary">
                {t('rfqAgreements.dispute.raisedBy', {
                  role: t(`rfqAgreements.role.${dispute.role}`),
                  who: who(dispute.raisedBy),
                  date: when(dispute.raisedAt),
                })}
              </p>
              <p className="break-words">{dispute.reason}</p>
              {dispute.files.length > 0 && (
                <ul
                  aria-label={t('rfqAgreements.dispute.attached')}
                  className="text-data text-secondary"
                >
                  {dispute.files.map((file, index) => (
                    <li key={`${file.fileName}-${index}`}>
                      {`${file.fileName} (${format.fileSize(file.length)})`}
                    </li>
                  ))}
                </ul>
              )}
              <p
                className={
                  dispute.status === 'open' ? 'text-data text-down' : 'text-data text-secondary'
                }
              >
                {dispute.status === 'open' || !dispute.closedBy || !dispute.closedAt
                  ? t('rfqAgreements.dispute.status.open')
                  : t('rfqAgreements.dispute.closedBy', {
                      status: t(`rfqAgreements.dispute.status.${dispute.status}`),
                      who: who(dispute.closedBy),
                      date: when(dispute.closedAt),
                    })}
              </p>
              {dispute.note && <p className="break-words text-data">{dispute.note}</p>}
            </li>
          ))}
        </ol>
      )}
      {canCloseDispute && <Button onClick={onClose}>{t('rfqAgreements.dispute.close')}</Button>}
      {canDispute && (
        <>
          <Button onClick={onRaise}>{t('rfqAgreements.dispute.raise')}</Button>
          <p className="text-data text-secondary">{t('rfqAgreements.dispute.rule')}</p>
        </>
      )}
    </section>
  )
}
