import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useDownloadAuditReport, useFinancialSource } from '@/entities/fundamentals'
import type { FinancialSourceDto } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { saveBlob } from '@/shared/lib/download'
import { Dialog } from '@/shared/ui/Dialog'
import { Panel } from '@/shared/ui/Panel'
import { QueryView } from '@/shared/ui/QueryView'

interface DataSourcePanelProps {
  securityId: string
  /** "Compare with peers (RV)": the page opens the comparison. */
  onCompare: () => void
}

/**
 * Screen 36, data source: the latest year and its audit, the statutory auditor's opinion, the
 * publication date, the standard, the CMarket adjustments ◆ (their details in a window), the next
 * accounts expected, the audited report's PDF, the versions a correction keeps; "Compare with peers
 * (RV)". API /securities/{id}/financials/source.
 */
export function DataSourcePanel({ securityId, onCompare }: DataSourcePanelProps) {
  const { t } = useTranslation()
  const source = useFinancialSource(securityId)

  return (
    <Panel title={t('fa.dataSource.title')} code="DOC" bodyClassName="flex min-h-0 flex-col">
      <QueryView
        query={source}
        isEmpty={(data) => data.fiscalYear === null}
        emptyMessage={t('fa.empty')}
      >
        {(data) => <SourceLines data={data} />}
      </QueryView>
      <div className="shrink-0 px-3 pb-2">
        <button
          type="button"
          onClick={onCompare}
          className="w-full border border-info px-3 py-1.5 font-sans text-data text-info hover:bg-info/10"
        >
          {t('fa.dataSource.compare')}
        </button>
      </div>
    </Panel>
  )
}

function SourceLines({ data }: { data: FinancialSourceDto }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [details, setDetails] = useState(false)
  const download = useDownloadAuditReport()
  const status = data.auditStatus ? t(`fa.audit.${data.auditStatus}`) : '—'
  const lines: [string, ReactNode][] = [
    [
      t('fa.dataSource.latestYear'),
      t('fa.dataSource.yearStatus', { year: data.fiscalYear, status }),
    ],
    [
      t('fa.dataSource.auditor'),
      data.opinion
        ? `${data.auditor ?? ''} · ${t('fa.dataSource.opinion', { opinion: t(`fa.opinions.${data.opinion}`) })}`
        : '—',
    ],
    [t('fa.dataSource.published'), data.publishedOn ? format.isoDate(data.publishedOn) : '—'],
    [t('fa.dataSource.standard'), data.standard ?? '—'],
    [
      t('fa.dataSource.adjustments'),
      data.adjustments.length === 0 ? (
        t('fa.dataSource.noAdjustment')
      ) : (
        <button
          type="button"
          onClick={() => setDetails(true)}
          className="text-info hover:underline"
        >
          {t('fa.dataSource.adjustmentsCount', { count: data.adjustments.length })}
        </button>
      ),
    ],
    [
      t('fa.dataSource.next'),
      data.next
        ? t(
            data.next.period === 'halfYear' ? 'fa.dataSource.nextHalf' : 'fa.dataSource.nextAnnual',
            {
              year: data.next.fiscalYear,
              date: format.isoDate(data.next.due),
            },
          )
        : '—',
    ],
  ]
  return (
    <div className="min-h-0 flex-1 px-3 py-1">
      <dl>
        {lines.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-3 border-b border-border/40 py-1.5"
          >
            <dt className="font-sans text-data text-secondary">{label}</dt>
            <dd className="text-right font-mono text-data">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="py-2 font-sans text-data">
        {data.reportId ? (
          <button
            type="button"
            disabled={download.isPending}
            onClick={() =>
              download.mutate(
                { securityId: data.securityId, reportId: data.reportId! },
                { onSuccess: (blob) => saveBlob(blob, data.reportFileName ?? 'report.pdf') },
              )
            }
            className="text-info hover:underline disabled:opacity-60"
          >
            {t('fa.dataSource.report', { year: data.fiscalYear })}
          </button>
        ) : (
          <span className="text-secondary">{t('fa.dataSource.noReport')}</span>
        )}
      </p>
      {data.versions.length > 0 && (
        <details className="font-sans text-data">
          <summary className="cursor-pointer text-secondary">{t('fa.dataSource.versions')}</summary>
          <ul className="mt-1 space-y-0.5 font-mono">
            {data.versions.map((version) => (
              <li key={version.id}>
                {t('fa.dataSource.versionLine', {
                  year: version.fiscalYear,
                  period: version.period === 'halfYear' ? ' H1' : '',
                  version: version.version,
                  state: t(`fa.states.${version.state}`),
                })}
              </li>
            ))}
          </ul>
        </details>
      )}
      <Dialog
        open={details}
        onClose={() => setDetails(false)}
        title={t('fa.dataSource.adjustmentsTitle')}
      >
        <ul className="space-y-2 font-sans text-data">
          {data.adjustments.map((adjustment) => (
            <li key={`${adjustment.fiscalYear}-${adjustment.lineItem}`}>
              {t('fa.dataSource.adjustmentLine', {
                year: adjustment.fiscalYear,
                line: t(`fa.lines.${adjustment.lineItem}`, { currency: 'XAF' }),
                amount: format.signed(adjustment.amount, 0),
                published: format.number(adjustment.published, 0),
                explanation: adjustment.explanation,
              })}
            </li>
          ))}
        </ul>
      </Dialog>
    </div>
  )
}
