import { useTranslation } from 'react-i18next'
import { reportStatusTone, useSvtReports } from '@/entities/svt-compliance'
import { useFormat } from '@/shared/i18n'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * The submission history (spec, screen 47: "Report, date, status, number of approvals"): every
 * State's reports approved or sent, the newest first; a report sent again reads "Resent
 * (correction)".
 */
export function ReportHistoryPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const reports = useSvtReports()
  return (
    <Panel title={t('panels.svtReportHistory')} code="SVT REP">
      <QueryView
        query={reports}
        isEmpty={(rows) => rows.length === 0}
        emptyMessage={t('svtCompliance.history.empty')}
      >
        {(rows) => (
          <div className="p-2">
            <table className="w-full text-data" aria-label={t('svtCompliance.history.table')}>
              <thead className="sticky top-0 bg-panel text-left text-secondary">
                <tr>
                  <th className="py-1 font-normal">{t('svtCompliance.history.report')}</th>
                  <th className="font-normal">{t('svtCompliance.history.date')}</th>
                  <th className="font-normal">{t('svtCompliance.history.status')}</th>
                  <th className="text-right font-normal">{t('svtCompliance.history.approvals')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-border/60">
                    <th scope="row" className="py-1 text-left font-normal text-primary">
                      {t(`svtCompliance.history.${row.kind}`, {
                        period:
                          row.kind === 'weekly'
                            ? row.period.split('-')[1]
                            : row.period.split('-').reverse().join(' '),
                      })}{' '}
                      <span className="font-mono text-caption text-secondary">{row.state}</span>
                    </th>
                    <td className="font-mono text-secondary">
                      {format.dayMonth(row.at)} {format.time(row.at)}
                    </td>
                    <td className={reportStatusTone(row.status)}>
                      {t(`svtCompliance.status.${row.status}`)}
                    </td>
                    <td className="text-right font-mono">{format.number(row.approvals, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </QueryView>
    </Panel>
  )
}
