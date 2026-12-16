import { useTranslation } from 'react-i18next'
import { useSvtCompliance } from '@/entities/svt-compliance'
import { AllocationsButton } from '@/features/key-primary-allocations'
import { ScreenWorkspace } from '@/features/workspace-layout'
import { useFormat } from '@/shared/i18n'
import type { ScreenProps } from '@/shared/routes/screens'
import { useSearchParamsUpdate, withParams } from '@/shared/routes/useSearchParamsUpdate'
import { Select } from '@/shared/ui/form/Select'
import {
  CommitmentsPanel,
  ComplianceCountersPanel,
  QuarterlyReportPanel,
  ReportHistoryPanel,
  WeeklyReportPanel,
} from '@/widgets/svt-compliance-panels'
import { SVT_COMPLIANCE_LAYOUT } from '../config/layout'

const STATE = /^[A-Z]{2}$/
const YEAR = /^\d{4}$/

/**
 * Screen 47, SVT REP (spec section 9, eighth version; ROADMAP step 97): the SVT's assessment by
 * State and year, its weekly and quarterly reports, their history, its contacts and the code of
 * conduct. The State and the year live in the address; the API gives the first State that licensed
 * the SVT and this year by default.
 */
export function SvtCompliancePage({ screenId }: ScreenProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const [params, updateParams] = useSearchParamsUpdate()
  const stateParam = params.get('state')
  const yearParam = params.get('year')
  const compliance = useSvtCompliance(
    stateParam && STATE.test(stateParam) ? stateParam : null,
    yearParam && YEAR.test(yearParam) ? Number(yearParam) : null,
  )
  const data = compliance.data
  const state = data?.state ?? null

  const panels = {
    counters: <ComplianceCountersPanel compliance={compliance} />,
    weekly: <WeeklyReportPanel key={state} state={state} />,
    quarterly: <QuarterlyReportPanel key={state} state={state} />,
    history: <ReportHistoryPanel />,
    commitments: <CommitmentsPanel />,
  }

  return (
    <div className="flex h-full flex-col">
      {data && (
        <div className="flex shrink-0 flex-wrap items-center gap-3 px-2 pt-2 text-data">
          <label className="flex items-center gap-2 text-secondary">
            {t('svtCompliance.filters.state')}
            <Select
              value={data.state}
              options={data.states.map((code) => ({ value: code, label: format.country(code) }))}
              onChange={(next) => updateParams((current) => withParams(current, { state: next }))}
            />
          </label>
          <label className="flex items-center gap-2 text-secondary">
            {t('svtCompliance.filters.period')}
            <Select
              value={String(data.year)}
              options={data.years.map((year) => ({
                value: String(year),
                label:
                  year === data.year
                    ? t('svtCompliance.filters.periodValue', {
                        year,
                        date: format.isoDate(data.to),
                      })
                    : String(year),
              }))}
              onChange={(next) => updateParams((current) => withParams(current, { year: next }))}
            />
          </label>
          <AllocationsButton state={data.state} year={data.year} />
          <span className="ml-auto text-caption text-secondary">
            {t('svtCompliance.filters.criteria')}
          </span>
        </div>
      )}
      <div className="min-h-0 flex-1">
        <ScreenWorkspace
          screenId={screenId}
          defaultLayout={SVT_COMPLIANCE_LAYOUT}
          panels={panels}
        />
      </div>
    </div>
  )
}
