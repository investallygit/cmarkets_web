import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { periodParts, useQuarterlyReport } from '@/entities/svt-compliance'
import { SvtReportActions } from '@/features/approve-svt-report'
import type { SvtShareDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/** The quarterly report's sections and their bars' colours (screen 47's mockup). */
const SECTIONS = [
  { key: 'byMaturity', bar: 'bg-info' },
  { key: 'byClientType', bar: 'bg-accent-amber' },
  { key: 'byZone', bar: 'bg-up' },
] as const

/**
 * The quarterly report (spec, screen 47: "Secondary activity by residual maturity, client type and
 * geographic zone"; "sent within 10 days after quarter end"): the quarter under way to today, its
 * shares by face amount, the basis and the due date; approved by two users and sent as the weekly.
 */
export function QuarterlyReportPanel({ state }: { state: string | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [quarter, setQuarter] = useState('current')
  const report = useQuarterlyReport(quarter, state)
  const data = report.data
  return (
    <Panel
      title={
        data
          ? t('svtCompliance.quarterly.title', {
              quarter: data.quarter.split('-')[1],
              year: periodParts(data.quarter).year,
              date: format.isoDate(data.asOf),
            })
          : t('panels.svtQuarterlyReport')
      }
      code="SVT REP"
      options={
        data && (
          // On a phone the caption gives way, never the buttons beside it (SVT REP at 320 px).
          <div className="flex min-w-0 items-center gap-1">
            <span
              className="min-w-0 truncate font-mono text-caption text-secondary uppercase"
              title={t('svtCompliance.quarterly.subtitle')}
            >
              {t('svtCompliance.quarterly.subtitle')}
            </span>
            <span className="flex shrink-0 gap-1">
              <Button
                size="sm"
                icon={ChevronLeft}
                aria-label={t('svtCompliance.quarterly.previous')}
                onClick={() => setQuarter(data.previous)}
              />
              <Button
                size="sm"
                icon={ChevronRight}
                aria-label={t('svtCompliance.quarterly.next')}
                disabled={!data.next}
                onClick={() => data.next && setQuarter(data.next)}
              />
            </span>
          </div>
        )
      }
    >
      <QueryView query={report}>
        {(quarterly) => (
          <div className="flex min-h-full flex-col gap-2 p-2">
            <div className="flex-1">
              {quarterly.trades === 0 ? (
                <p className="text-data text-secondary">{t('svtCompliance.quarterly.empty')}</p>
              ) : (
                SECTIONS.map((section) => (
                  <section
                    key={section.key}
                    className="mb-2"
                    aria-labelledby={`svt-${section.key}`}
                  >
                    <h3
                      id={`svt-${section.key}`}
                      className="mb-1 font-sans text-title text-accent-amber uppercase"
                    >
                      {t(`svtCompliance.quarterly.${section.key}`)}
                    </h3>
                    <ul className="flex flex-col gap-0.5">
                      {quarterly[section.key].map((share) => (
                        <Bar
                          key={share.key}
                          share={share}
                          state={quarterly.state}
                          bar={section.bar}
                        />
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </div>
            <p className="text-caption text-secondary">
              {t('svtCompliance.quarterly.basis', {
                count: quarterly.trades,
                // Due within the tenth day: the day before the API's midnight.
                date: format.date(Date.parse(quarterly.report.dueAt) - 1),
              })}
            </p>
            <SvtReportActions
              kind="quarterly"
              period={quarterly.quarter}
              state={quarterly.state}
              report={quarterly.report}
            />
          </div>
        )}
      </QueryView>
    </Panel>
  )
}

function Bar({ share, state, bar }: { share: SvtShareDto; state: string; bar: string }) {
  const { t } = useTranslation()
  const format = useFormat()
  const label =
    share.key === 'state'
      ? format.country(state)
      : t(`svtCompliance.quarterly.keys.${share.key}` as 'svtCompliance.quarterly.keys.bank')
  return (
    <li className="grid grid-cols-[minmax(7rem,1fr)_2fr_3rem] items-center gap-2 text-data">
      <span className="truncate text-primary">{label}</span>
      <span aria-hidden className="h-2 bg-panel-header">
        <span className={`block h-full ${bar}`} style={{ width: `${Math.min(100, share.pct)}%` }} />
      </span>
      <span className="text-right font-mono text-secondary">{format.number(share.pct, 0)}%</span>
    </li>
  )
}
