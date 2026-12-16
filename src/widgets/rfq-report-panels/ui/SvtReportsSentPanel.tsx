import { Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useStaffSvtReportFile, useStaffSvtReports } from '@/entities/svt-compliance'
import type { StaffSvtReportDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { Button } from '@/shared/ui/form/Button'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

/**
 * The reports the SVTs sent to the States (screen 47), as CMarket's compliance team reads them on
 * RFQ REP (spec section 17: "CMarket staff access is named and logged"; ROADMAP decision 113): the
 * latest first, each downloadable as the SVT's Excel file, every download in the audit log.
 */
export function SvtReportsSentPanel() {
  const { t } = useTranslation()
  const format = useFormat()
  const reports = useStaffSvtReports(null)
  const file = useStaffSvtReportFile()

  const label = (row: StaffSvtReportDto) =>
    t(`rfqReports.svt.${row.kind}`, {
      period:
        row.kind === 'weekly'
          ? row.period.split('-')[1]
          : row.period.split('-').reverse().join(' '),
    })

  return (
    <Panel title={t('panels.svtReportsSent')} code="RFQ REP">
      <QueryView
        query={reports}
        isEmpty={(rows) => rows.length === 0}
        emptyMessage={t('rfqReports.svt.empty')}
      >
        {(rows) => (
          <div className="flex flex-col gap-2 p-2">
            <p className="text-caption text-secondary">{t('rfqReports.svt.logged')}</p>
            {file.isError && (
              <p role="alert" className="text-caption text-down">
                {t('rfqReports.svt.failed')}
              </p>
            )}
            <table className="w-full text-data" aria-label={t('rfqReports.svt.table')}>
              <thead className="sticky top-0 bg-panel text-left text-secondary">
                <tr>
                  <th className="py-1 font-normal">{t('rfqReports.svt.svt')}</th>
                  <th className="font-normal">{t('rfqReports.svt.report')}</th>
                  <th className="font-normal">{t('rfqReports.svt.sentAt')}</th>
                  <th className="w-7">
                    <span className="sr-only">{t('rfqReports.svt.downloadColumn')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-border/60">
                    <th scope="row" className="py-1 text-left font-normal text-primary">
                      {row.svt.name}
                    </th>
                    <td>
                      {label(row)}{' '}
                      <span className="font-mono text-caption text-secondary">{row.state}</span>
                      {row.sends > 1 && (
                        <span className="block text-caption text-secondary">
                          {t('rfqReports.svt.resent', { count: row.sends })}
                        </span>
                      )}
                    </td>
                    <td className="font-mono text-secondary">
                      {format.dayMonth(row.sentAt)} {format.time(row.sentAt)}
                    </td>
                    <td className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={Download}
                        aria-label={t('rfqReports.svt.download', {
                          report: label(row),
                          svt: row.svt.name,
                        })}
                        disabled={file.isPending}
                        onClick={() =>
                          file.mutate(row.id, {
                            onSuccess: (blob) =>
                              saveBlob(blob, `${row.svt.name} - ${row.state} ${row.period}.xlsx`),
                          })
                        }
                      />
                    </td>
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
