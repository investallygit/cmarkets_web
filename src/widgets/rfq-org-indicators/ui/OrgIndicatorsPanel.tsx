import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { formatFace, useRfqOrgSummary } from '@/entities/rfq'
import type { RfqOrgCriteria, RfqOrgSummaryDto } from '@/shared/api/contracts'
import { useLocale } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

type Indicator = keyof RfqOrgSummaryDto

/** The mockup's six tiles, in its order, and the colour of each figure. */
const INDICATORS: readonly (readonly [Indicator, string])[] = [
  ['requests', 'text-primary'],
  ['open', 'text-info'],
  ['awaitingSvt', 'text-accent-amber'],
  ['concluded', 'text-up'],
  ['drafts', 'text-primary'],
  ['nominalConcluded', 'text-accent-amber'],
]

/**
 * Screen 22c's indicators (spec: "Requests in the period, open, awaiting SVT, concluded, drafts,
 * nominal concluded"; GET /rfq/org/summary), for the period and "My RFQs only" of the filters.
 */
export function OrgIndicatorsPanel({ criteria }: { criteria: RfqOrgCriteria }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const summary = useRfqOrgSummary({ from: criteria.from, to: criteria.to, mine: criteria.mine })
  return (
    <Panel title={t('panels.rfqOrgIndicators')} code="RFQ ORG">
      <QueryView query={summary}>
        {(figures) => (
          <dl
            aria-label={t('rfqOrg.indicators.label')}
            className="grid flex-1 grid-cols-3 gap-2 p-2 md:grid-cols-6"
          >
            {INDICATORS.map(([key, colour]) => (
              <div key={key} className="rounded-sm border border-border px-3 py-1.5">
                <dt className="font-sans text-caption text-secondary uppercase">
                  {t(`rfqOrg.indicators.${key}`)}
                </dt>
                <dd className={clsx('text-figure tabular-nums', colour)}>
                  {key === 'nominalConcluded'
                    ? `${formatFace(figures[key], locale)} XAF`
                    : figures[key]}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </QueryView>
    </Panel>
  )
}
