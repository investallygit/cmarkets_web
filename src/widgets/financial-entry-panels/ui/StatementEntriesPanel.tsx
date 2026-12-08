import { clsx } from 'clsx'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useAuditReports,
  useStatementEntries,
  useStatementEntryActions,
} from '@/entities/fundamentals'
import { useSecurities } from '@/entities/security'
import type { AuditStatus, StatementPeriod } from '@/shared/api/contracts'
import { useFormat } from '@/shared/i18n'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { FileDrop } from '@/shared/ui/form/FileDrop'
import { Select } from '@/shared/ui/form/Select'
import { Panel } from '@/shared/ui/Panel'
import { FISCAL_YEARS } from '../lib/entryDraft'
import { QueryView } from '@/shared/ui/QueryView'
import { toast } from '@/shared/ui/toast'

interface StatementEntriesPanelProps {
  selectedId: string | null
  onSelect: (id: string) => void
}

/**
 * FIN_STATEMENTS (screen 36, entry steps 2 to 4): the entries, those waiting for an approval first;
 * a new entry of an issuer's year, audited on its report, or a CSV of the company template that
 * fills one. API /data/financials/entries.
 */
export function StatementEntriesPanel({ selectedId, onSelect }: StatementEntriesPanelProps) {
  const { t } = useTranslation()
  const format = useFormat()
  const entries = useStatementEntries()
  const equities = useSecurities({ type: 'equity' })
  const { create, importFile } = useStatementEntryActions()
  const [securityId, setSecurityId] = useState('')
  const [fiscalYear, setFiscalYear] = useState<number | null>(new Date().getFullYear() - 1)
  const [period, setPeriod] = useState<StatementPeriod>('annual')
  const [auditStatus, setAuditStatus] = useState<AuditStatus>('audited')
  const [reportId, setReportId] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const reports = useAuditReports(securityId || null)
  const fitting = (reports.data ?? []).filter((report) => report.fiscalYear === fiscalYear)
  const audited = period === 'annual' && auditStatus === 'audited'
  const ready = securityId && fiscalYear && (!audited || reportId)

  const start = () => {
    if (!ready) return
    create.mutate(
      {
        securityId,
        fiscalYear,
        period,
        auditStatus: audited ? 'audited' : 'unaudited',
        auditReportId: audited ? reportId : null,
      },
      { onSuccess: (entry) => onSelect(entry.id), onError: (error) => toast.error(error.message) },
    )
  }

  return (
    <Panel title={t('finEntry.list.title')} code="IMP" bodyClassName="min-h-0 overflow-auto">
      <p className="px-3 pt-2 font-sans text-title text-secondary">{t('finEntry.intro')}</p>
      <div>
        <QueryView
          query={entries}
          isEmpty={(data) => data.length === 0}
          emptyMessage={t('finEntry.list.empty')}
        >
          {(data) => (
            <ul className="font-sans text-data">
              {data.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(entry.id)}
                    aria-current={entry.id === selectedId ? 'true' : undefined}
                    className={clsx(
                      'flex w-full items-center justify-between gap-2 border-b border-border/40 px-3 py-1.5 text-left hover:bg-row-alt',
                      entry.id === selectedId && 'bg-selected',
                    )}
                  >
                    <span className="min-w-0 truncate">
                      <span className="font-mono text-accent-amber">{entry.securityCode}</span>{' '}
                      {entry.fiscalYear}
                      {entry.period === 'halfYear' ? ' H1' : ''} · v{entry.version} ·{' '}
                      {entry.enteredBy ?? '—'}
                    </span>
                    <span
                      className={clsx(
                        'shrink-0',
                        entry.state === 'submitted' ? 'text-warning' : 'text-secondary',
                      )}
                    >
                      {t(`fa.states.${entry.state}`)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </QueryView>
      </div>
      <form
        className="grid grid-cols-2 gap-2 border-b p-3"
        onSubmit={(event) => {
          event.preventDefault()
          start()
        }}
      >
        <Field label={t('finEntry.entry.security')}>
          <Select
            value={securityId}
            onChange={(value) => {
              setSecurityId(value)
              setReportId('')
            }}
            options={[
              { value: '', label: '—' },
              ...(equities.data ?? []).map((equity) => ({
                value: equity.id,
                label: `${equity.code} · ${equity.name}`,
              })),
            ]}
          />
        </Field>
        <Field label={t('finEntry.entry.fiscalYear')}>
          <Select
            value={String(fiscalYear ?? '')}
            onChange={(value) => setFiscalYear(Number(value))}
            options={FISCAL_YEARS.map((year) => ({ value: String(year), label: String(year) }))}
          />
        </Field>
        <Field label={t('finEntry.entry.period')}>
          <Select
            value={period}
            onChange={setPeriod}
            options={(['annual', 'halfYear'] as const).map((value) => ({
              value,
              label: t(`fa.periods.${value}`),
            }))}
          />
        </Field>
        <Field label={t('finEntry.entry.auditStatus')}>
          <Select
            value={period === 'annual' ? auditStatus : 'unaudited'}
            onChange={setAuditStatus}
            disabled={period !== 'annual'}
            options={(['audited', 'unaudited'] as const).map((value) => ({
              value,
              label: t(`fa.audit.${value}`),
            }))}
          />
        </Field>
        {audited && (
          <Field label={t('finEntry.entry.report')} className="col-span-2">
            <Select
              value={reportId}
              onChange={setReportId}
              options={[
                { value: '', label: '—' },
                ...fitting.map((report) => ({
                  value: report.id,
                  label: `${report.fileName} · ${format.isoDate(report.publishedOn)}`,
                })),
              ]}
            />
          </Field>
        )}
        <div className="col-span-2 flex flex-wrap items-end gap-2">
          <Button type="submit" variant="primary" disabled={!ready} busy={create.isPending}>
            {t('finEntry.entry.create')}
          </Button>
        </div>
        <Field
          label={t('finEntry.entry.file')}
          hint={t('finEntry.entry.template')}
          className="col-span-2"
        >
          <FileDrop file={file} onChange={setFile} accept=".csv,text/csv" maxSize={512 * 1024} />
        </Field>
        <div className="col-span-2">
          <Button
            type="button"
            disabled={!file}
            busy={importFile.isPending}
            onClick={() =>
              file &&
              importFile.mutate(
                { file, entryId: null },
                {
                  onSuccess: (entry) => {
                    setFile(null)
                    onSelect(entry.id)
                  },
                  onError: (error) => toast.error(error.message),
                },
              )
            }
          >
            {t('finEntry.entry.importFile')}
          </Button>
        </div>
      </form>
    </Panel>
  )
}
