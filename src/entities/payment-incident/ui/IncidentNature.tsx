import { useTranslation } from 'react-i18next'
import type { PaymentIncidentDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { NATURE_TONE } from '../lib/incident'

/**
 * How an incident ended, in words: "Paid late (19 d)", "Paid 60% (12 d late)", "Unpaid (60 d)";
 * red for a loss, amber for a delay (ROADMAP decision 112).
 */
export function IncidentNature({
  incident,
}: {
  incident: Pick<PaymentIncidentDto, 'nature' | 'paidPct' | 'daysLate'>
}) {
  const { t } = useTranslation()
  const format = useFormat()
  return (
    <span className={NATURE_TONE[incident.nature]}>
      {t(`paymentIncidents.natures.${incident.nature}`, {
        share: format.number(incident.paidPct, 0),
        days: incident.daysLate,
      })}
    </span>
  )
}
