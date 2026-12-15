import { useTranslation } from 'react-i18next'
import { useRfqLimits } from '@/entities/organization'
import { RfqLimitsForm } from '@/features/edit-rfq-limits'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/** RFQ LIM's limits, the Middle Office's (ROADMAP decision 103): the form keyed by its save. */
export function LimitsPanel() {
  const { t } = useTranslation()
  const limits = useRfqLimits(true)
  return (
    <Panel title={t('panels.rfqLimits')} code="RFQ LIM">
      <QueryView query={limits}>
        {(data) => <RfqLimitsForm key={data.updatedAt ?? 'none'} limits={data} />}
      </QueryView>
    </Panel>
  )
}
