import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { periodParts, useWeeklyReport } from '@/entities/svt-compliance'
import { SvtReportActions } from '@/features/approve-svt-report'
import { ImportTradesButton } from '@/features/import-svt-trades'
import type { SvtWeeklyLineDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * The weekly report (spec, screen 47: "For each BTA and OTA line: number of trades, buys, sells,
 * average price or rate, low and high; total; import of off-platform trades; Approve (two people),
 * Send, Download XLSX"), the last week over first, the weeks before and after a click away; the
 * report's addresses, its sources and its rule beneath.
 */
export function WeeklyReportPanel({ state }: { state: string | null }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [week, setWeek] = useState('current')
  const report = useWeeklyReport(week, state)
  const data = report.data
  const recipients = data
    ? data.report.recipients.length > 0
      ? t('svtCompliance.weekly.recipients', { state: data.state })
      : t('svtCompliance.weekly.noRecipients')
    : ''
  return (
    <Panel
      title={
        data
          ? t('svtCompliance.weekly.title', {
              week: periodParts(data.week).number,
              from: format.isoDate(data.from),
              to: format.isoDate(data.to),
            })
          : t('panels.svtWeeklyReport')
      }
      code="SVT REP"
      options={
        data && (
          // On a phone the caption gives way, never the buttons beside it (SVT REP at 320 px).
          <div className="flex min-w-0 items-center gap-1">
            <span
              className="min-w-0 truncate font-mono text-caption text-secondary uppercase"
              title={recipients}
            >
              {recipients}
            </span>
            <span className="flex shrink-0 gap-1">
              <Button
                size="sm"
                icon={ChevronLeft}
                aria-label={t('svtCompliance.weekly.previous')}
                onClick={() => setWeek(data.previous)}
              />
              <Button
                size="sm"
                icon={ChevronRight}
                aria-label={t('svtCompliance.weekly.next')}
                disabled={!data.next}
                onClick={() => data.next && setWeek(data.next)}
              />
            </span>
          </div>
        )
      }
    >
      <QueryView query={report}>
        {(weekly) => (
          <div className="flex min-h-full flex-col gap-2 p-2">
            <div className="flex-1">
              <table className="w-full text-data" aria-label={t('svtCompliance.weekly.table')}>
                <thead className="sticky top-0 bg-panel text-secondary">
                  <tr className="text-right">
                    <th className="py-1 pr-3 text-left font-normal">
                      {t('svtCompliance.weekly.line')}
                    </th>
                    <th className="text-left font-normal">{t('svtCompliance.weekly.ciu')}</th>
                    <th className="font-normal">{t('svtCompliance.weekly.trades')}</th>
                    <th className="font-normal">{t('svtCompliance.weekly.buys')}</th>
                    <th className="font-normal">{t('svtCompliance.weekly.sells')}</th>
                    <th className="font-normal">{t('svtCompliance.weekly.average')}</th>
                    <th className="font-normal">{t('svtCompliance.weekly.low')}</th>
                    <th className="font-normal">{t('svtCompliance.weekly.high')}</th>
                  </tr>
                </thead>
                <tbody>
                  {weekly.lines.map((line) => (
                    <Line key={line.securityId} line={line} />
                  ))}
                  {weekly.lines.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-2 text-secondary">
                        {t('svtCompliance.weekly.empty')}
                      </td>
                    </tr>
                  )}
                </tbody>
                {weekly.lines.length > 0 && (
                  <tfoot>
                    <tr className="border-t border-border text-right font-mono text-accent-amber">
                      <th scope="row" className="py-1 text-left font-sans font-normal">
                        {t('svtCompliance.weekly.total')}
                      </th>
                      <td />
                      <td>{format.number(weekly.trades, 0)}</td>
                      <td>{format.compact(weekly.bought)}</td>
                      <td>{format.compact(weekly.sold)}</td>
                      <td colSpan={3} />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
            <div className="text-caption text-secondary">
              <p>
                {t('svtCompliance.weekly.sources', {
                  agreements: weekly.agreements,
                  declared: weekly.declared,
                })}
              </p>
              <p>{t('svtCompliance.weekly.rule')}</p>
            </div>
            <SvtReportActions
              kind="weekly"
              period={weekly.week}
              state={weekly.state}
              report={weekly.report}
              before={<ImportTradesButton />}
            />
          </div>
        )}
      </QueryView>
    </Panel>
  )
}

function Line({ line }: { line: SvtWeeklyLineDto }) {
  const format = useFormat()
  const measure = (value: number | null) =>
    value === null ? '–' : line.byRate ? `${format.number(value, 2)}%` : format.number(value, 2)
  return (
    <tr className="border-t border-border/60 text-right font-mono">
      <th scope="row" className="py-1 pr-3 text-left font-normal whitespace-nowrap text-primary">
        {line.code}
      </th>
      <td className="text-left whitespace-nowrap text-secondary">{line.ciu ?? line.isin ?? ''}</td>
      <td>{format.number(line.trades, 0)}</td>
      <td className={line.bought > 0 ? 'text-up' : 'text-secondary'}>
        {line.bought > 0 ? format.compact(line.bought) : '–'}
      </td>
      <td className={line.sold > 0 ? 'text-down' : 'text-secondary'}>
        {line.sold > 0 ? format.compact(line.sold) : '–'}
      </td>
      <td className="text-primary">{measure(line.average)}</td>
      <td className="text-secondary">{measure(line.low)}</td>
      <td className="text-secondary">{measure(line.high)}</td>
    </tr>
  )
}
