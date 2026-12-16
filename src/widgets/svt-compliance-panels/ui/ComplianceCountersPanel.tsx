import type { UseQueryResult } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { alertsOf, criterionTone, isShare } from '@/entities/svt-compliance'
import type { SvtComplianceDto, SvtCriterionDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * Screen 47's counters (spec: "Auction attendance (minimum 60%), share of amounts awarded (minimum
 * 5%), resale of subscriptions (minimum 30%), secondary market share (minimum 2%), average posted
 * spread against the reference spread, incidents over 12 months (suspension at 3)") with the State's
 * thresholds, and the alert of each criterion below its minimum with the volume still needed
 * before 31/12. An SVT reads its own figures only; no ranking.
 */
export function ComplianceCountersPanel({
  compliance,
}: {
  compliance: UseQueryResult<SvtComplianceDto>
}) {
  const { t } = useTranslation()
  return (
    <Panel title={t('panels.svtComplianceCounters')} code="SVT REP">
      <QueryView query={compliance}>
        {(data) => (
          <div className="flex h-full flex-col gap-px">
            <dl className="grid flex-1 grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 xl:grid-cols-6">
              {data.criteria.map((criterion) => (
                <Counter key={criterion.criterion} criterion={criterion} unit={data.spreadUnit} />
              ))}
            </dl>
            <Alerts compliance={data} />
          </div>
        )}
      </QueryView>
    </Panel>
  )
}

function Counter({ criterion, unit }: { criterion: SvtCriterionDto; unit: 'bp' | 'cents' }) {
  const { t } = useTranslation()
  const format = useFormat()
  const value = useValue()
  const threshold =
    criterion.criterion === 'spread'
      ? t('svtCompliance.threshold.reference', {
          value: value(criterion.threshold, criterion, unit),
        })
      : criterion.criterion === 'incidents'
        ? t('svtCompliance.threshold.suspension', { value: format.number(criterion.threshold, 0) })
        : t('svtCompliance.threshold.min', { value: value(criterion.threshold, criterion, unit) })
  return (
    <div className="flex flex-col justify-center bg-panel px-3 py-1.5">
      <dt className="font-sans text-title text-secondary uppercase">
        {t(`svtCompliance.criteria.${criterion.criterion}`)}
      </dt>
      <dd className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span
          className={`font-mono text-figure whitespace-nowrap tabular-nums ${criterionTone(criterion)}`}
        >
          {criterion.value === null ? '–' : value(criterion.value, criterion, unit)}
        </span>
        {/* "Nothing to measure yet" wraps in a tile of a phone's two columns (SVT REP at 320 px). */}
        <span
          className={`font-mono text-caption text-secondary ${criterion.value === null ? '' : 'whitespace-nowrap'}`}
        >
          {criterion.value === null ? t('svtCompliance.threshold.none') : threshold}
        </span>
      </dd>
    </div>
  )
}

/** A criterion's figure: a share in percent, the spread in its unit, the incidents counted. */
function useValue() {
  const { t } = useTranslation()
  const format = useFormat()
  return (value: number, criterion: SvtCriterionDto, unit: 'bp' | 'cents') =>
    isShare(criterion)
      ? `${format.number(value, Number.isInteger(value) ? 0 : 1)}%`
      : criterion.criterion === 'spread'
        ? t(`svtCompliance.unit.${unit}`, {
            value: format.number(value, Number.isInteger(value) ? 0 : 1),
          })
        : format.number(value, 0)
}

function Alerts({ compliance }: { compliance: SvtComplianceDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const value = useValue()
  const alerts = alertsOf(compliance)
  if (alerts.length === 0) return null
  return (
    <div role="status" className="border border-down/60 bg-panel px-3 py-1.5 text-data text-down">
      <ul>
        {alerts.map((criterion) => {
          const values = {
            value: value(criterion.value!, criterion, compliance.spreadUnit),
            threshold: value(criterion.threshold, criterion, compliance.spreadUnit),
            amount: format.compact(criterion.needed ?? 0),
            count: criterion.needed ?? 0,
          }
          const text =
            criterion.criterion === 'attendance'
              ? t('svtCompliance.alert.attendance', values)
              : t(
                  `svtCompliance.alert.${criterion.criterion as 'awardShare' | 'resale' | 'secondaryShare' | 'spread'}`,
                  values,
                )
          return (
            <li key={criterion.criterion}>
              {t('svtCompliance.alert.label')} {text}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
